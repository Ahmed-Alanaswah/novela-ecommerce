/**
 * MSW request handlers — the single mock backend used by the browser
 * (development and the production demo) and by Vitest.
 *
 * SECURITY NOTE: these handlers *simulate* server-side rules (validation,
 * authentication, ownership, pricing) so the frontend is built against realistic
 * contracts. They run inside the visitor's browser and therefore provide NO real
 * protection. Never put secrets or real user data behind them.
 */
import { delay, http, HttpResponse, type DefaultBodyType, type StrictRequest } from "msw";
import { z } from "zod";
import { env } from "@config/env";
import type { ApiErrorBody, ApiErrorCode } from "@api/contracts";
import { mockDb, resetDemoData } from "./db";

const base = new URL(env.apiBaseUrl, "http://localhost").pathname.replace(/\/$/, "");
/** `*` matches any origin, so the same handlers work in jsdom, dev and preview. */
const api = (path: string) => `*${base}${path}`;

const error = (
  status: number,
  code: ApiErrorCode,
  message: string,
  details?: Record<string, string>
) => HttpResponse.json<ApiErrorBody>({ error: { code, message, details } }, { status });

const validationError = (issues: z.core.$ZodIssue[]) =>
  error(
    400,
    "VALIDATION_ERROR",
    "The request contains invalid fields.",
    Object.fromEntries(issues.map((i) => [i.path.join(".") || "body", i.message]))
  );

const readJson = async (request: StrictRequest<DefaultBodyType>) => {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
};

const bearerToken = (request: Request) => {
  const header = request.headers.get("Authorization");
  return header?.startsWith("Bearer ") ? header.slice(7) : null;
};

/** Simulated authentication: resolves the user from the bearer token. */
const authenticate = (request: Request) => {
  const result = mockDb.resolveSession(bearerToken(request));
  if (result.ok) return { userId: result.userId } as const;
  return {
    response:
      result.reason === "SESSION_EXPIRED"
        ? error(401, "SESSION_EXPIRED", "Your session has expired. Please log in again.")
        : error(401, "UNAUTHORIZED", "Please log in to continue."),
  } as const;
};

/** Node (Vitest) never waits; the browser waits as configured by `VITE_MOCK_LATENCY`. */
const isBrowser = typeof window !== "undefined" && typeof navigator !== "undefined" && "serviceWorker" in navigator;
const simulateLatency = async () => {
  if (!isBrowser) return;
  if (env.mockLatency === "realistic") await delay("real");
  else if (env.mockLatency > 0) await delay(env.mockLatency);
};

/**
 * Wraps every resolver: adds the configured latency in the browser and turns
 * unexpected exceptions into a well-formed 500 instead of a broken response.
 */
type Resolver = Parameters<typeof http.get>[1];
const handle =
  (resolver: Resolver): Resolver =>
  async (info) => {
    await simulateLatency();
    try {
      return await resolver(info);
    } catch (e) {
      console.error("[mock api] unexpected error", e);
      return error(500, "INTERNAL_ERROR", "Something went wrong on our side. Please try again.");
    }
  };

const idParam = z.coerce.number().int().positive();

const loginSchema = z.object({
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(1),
});

const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
  email: z.string().trim().max(120).pipe(z.email()),
  password: z.string().min(8).max(128),
});

/** Query string of `GET /products`. Unknown keys are ignored; known keys are validated. */
const productQuerySchema = z.object({
  category: z
    .string()
    .regex(/^[a-z][a-z-]{0,30}$/, "Must be a lowercase category slug")
    .optional(),
  q: z.string().trim().max(80).optional().transform((v) => v || undefined),
  minPrice: z.coerce.number().min(0).max(100000).optional(),
  maxPrice: z.coerce.number().min(0).max(100000).optional(),
  sort: z.enum(["featured", "newest", "price-asc", "price-desc"]).optional(),
  featured: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  isNew: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  limit: z.coerce.number().int().min(1).max(48).optional(),
});

const placeOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number(),
      })
    )
    .max(50),
});

export const handlers = [
  // ---------------- catalog ----------------
  http.get(api("/categories"), handle(() => HttpResponse.json(mockDb.categories()))),

  http.get(
    api("/products"),
    handle(({ request }) => {
      const params = Object.fromEntries(new URL(request.url).searchParams);

      // Lookup by ids (cart, wishlist): unknown ids are simply omitted.
      if (params.ids !== undefined) {
        const parsed = params.ids.split(",").map((id) => idParam.safeParse(id));
        if (params.ids === "" || parsed.some((p) => !p.success)) {
          return error(400, "VALIDATION_ERROR", "`ids` must be a comma-separated list of ids.");
        }
        return HttpResponse.json(mockDb.productsByIds(parsed.map((p) => (p.success ? p.data : 0))));
      }

      const query = productQuerySchema.safeParse(params);
      if (!query.success) return validationError(query.error.issues);
      const { category, minPrice, maxPrice } = query.data;
      if (category !== undefined && !mockDb.categoryExists(category)) {
        return error(404, "CATEGORY_NOT_FOUND", `Category "${category}" does not exist.`);
      }
      if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
        return error(400, "VALIDATION_ERROR", "`minPrice` cannot be greater than `maxPrice`.", {
          minPrice: "Must be less than or equal to maxPrice",
        });
      }
      return HttpResponse.json(mockDb.queryProducts(query.data));
    })
  ),

  http.get(
    api("/products/:id/related"),
    handle(({ params }) => {
      const id = idParam.safeParse(params.id);
      if (!id.success || !mockDb.product(id.data)) {
        return error(404, "PRODUCT_NOT_FOUND", "Product not found.");
      }
      return HttpResponse.json(mockDb.relatedProducts(id.data));
    })
  ),

  http.get(
    api("/products/:id"),
    handle(({ params }) => {
      const id = idParam.safeParse(params.id);
      const product = id.success ? mockDb.product(id.data) : undefined;
      return product
        ? HttpResponse.json(product)
        : error(404, "PRODUCT_NOT_FOUND", "Product not found.");
    })
  ),

  // ---------------- demo ----------------
  // Restores the synthetic seed, ends all mock sessions and clears saved demo data.
  http.post(
    api("/demo/reset"),
    handle(() => {
      resetDemoData();
      return new HttpResponse(null, { status: 204 });
    })
  ),

  // ---------------- auth ----------------
  http.post(
    api("/auth/login"),
    handle(async ({ request }) => {
      const body = loginSchema.safeParse(await readJson(request));
      if (!body.success) return validationError(body.error.issues);
      const user = await mockDb.verifyCredentials(body.data.email, body.data.password);
      if (!user) return error(401, "INVALID_CREDENTIALS", "Incorrect email or password.");
      const session = mockDb.createSession(user.id);
      return HttpResponse.json({
        accessToken: session.token,
        expiresAt: new Date(session.expiresAt).toISOString(),
        user,
      });
    })
  ),

  http.post(
    api("/auth/register"),
    handle(async ({ request }) => {
      const body = registerSchema.safeParse(await readJson(request));
      if (!body.success) return validationError(body.error.issues);
      if (mockDb.findUserByEmail(body.data.email)) {
        return error(409, "EMAIL_TAKEN", "An account with this email already exists.");
      }
      const user = await mockDb.createUser(body.data);
      return HttpResponse.json({ user }, { status: 201 });
    })
  ),

  http.post(
    api("/auth/email-availability"),
    handle(async ({ request }) => {
      const body = z.object({ email: z.string().trim().pipe(z.email()) }).safeParse(await readJson(request));
      if (!body.success) return validationError(body.error.issues);
      return HttpResponse.json({ available: !mockDb.findUserByEmail(body.data.email) });
    })
  ),

  http.post(
    api("/auth/logout"),
    handle(({ request }) => {
      const token = bearerToken(request);
      if (token) mockDb.deleteSession(token);
      return new HttpResponse(null, { status: 204 });
    })
  ),

  // ---------------- wishlist (idempotent) ----------------
  http.get(
    api("/wishlist"),
    handle(({ request }) => {
      const auth = authenticate(request);
      if ("response" in auth) return auth.response;
      return HttpResponse.json({ productIds: mockDb.wishlistIds(auth.userId) });
    })
  ),

  http.get(
    api("/wishlist/products"),
    handle(({ request }) => {
      const auth = authenticate(request);
      if ("response" in auth) return auth.response;
      return HttpResponse.json(mockDb.productsByIds(mockDb.wishlistIds(auth.userId)));
    })
  ),

  http.put(
    api("/wishlist/:productId"),
    handle(({ request, params }) => {
      const auth = authenticate(request);
      if ("response" in auth) return auth.response;
      const id = idParam.safeParse(params.productId);
      if (!id.success || !mockDb.product(id.data)) {
        return error(404, "PRODUCT_NOT_FOUND", "Product not found.");
      }
      return HttpResponse.json({ productIds: mockDb.addToWishlist(auth.userId, id.data) });
    })
  ),

  http.delete(
    api("/wishlist/:productId"),
    handle(({ request, params }) => {
      const auth = authenticate(request);
      if ("response" in auth) return auth.response;
      const id = idParam.safeParse(params.productId);
      if (!id.success) return error(404, "PRODUCT_NOT_FOUND", "Product not found.");
      return HttpResponse.json({ productIds: mockDb.removeFromWishlist(auth.userId, id.data) });
    })
  ),

  // ---------------- orders ----------------
  http.get(
    api("/orders"),
    handle(({ request }) => {
      const auth = authenticate(request);
      if ("response" in auth) return auth.response;
      return HttpResponse.json(mockDb.ordersForUser(auth.userId));
    })
  ),

  http.get(
    api("/orders/:id"),
    handle(({ request, params }) => {
      const auth = authenticate(request);
      if ("response" in auth) return auth.response;
      const id = idParam.safeParse(params.id);
      const order = id.success ? mockDb.findOrder(id.data) : undefined;
      if (!order) return error(404, "ORDER_NOT_FOUND", "Order not found.");
      if (order.userId !== auth.userId) {
        return error(403, "FORBIDDEN", "You do not have access to this order.");
      }
      return HttpResponse.json(mockDb.toPublicOrder(order));
    })
  ),

  http.post(
    api("/orders"),
    handle(async ({ request }) => {
      const auth = authenticate(request);
      if ("response" in auth) return auth.response;

      const body = placeOrderSchema.safeParse(await readJson(request));
      if (!body.success) return validationError(body.error.issues);
      const { items } = body.data;
      if (items.length === 0) return error(400, "EMPTY_ORDER", "An order needs at least one item.");

      const seen = new Set<number>();
      for (const { productId, quantity } of items) {
        if (seen.has(productId)) {
          return error(400, "VALIDATION_ERROR", `Product ${productId} appears more than once.`);
        }
        seen.add(productId);
        const product = mockDb.product(productId);
        if (!product) {
          return error(400, "PRODUCT_NOT_FOUND", `Product ${productId} does not exist.`);
        }
        if (product.availability === "out_of_stock") {
          return error(400, "PRODUCT_UNAVAILABLE", `"${product.title.en}" is currently unavailable.`);
        }
        if (!Number.isInteger(quantity) || quantity < 1) {
          return error(400, "INVALID_QUANTITY", `Quantity for "${product.title.en}" must be a whole number of at least 1.`);
        }
        if (quantity > product.maxQuantity) {
          return error(
            400,
            "QUANTITY_EXCEEDS_LIMIT",
            `You can buy at most ${product.maxQuantity} of "${product.title.en}".`
          );
        }
      }

      // Prices come from the canonical catalog — any client-sent price is ignored.
      const order = mockDb.createOrder(
        auth.userId,
        items.map(({ productId, quantity }) => ({ productId, quantity }))
      );
      return HttpResponse.json(order, { status: 201 });
    })
  ),

  // Anything else under the API prefix is a clear 404 instead of a silent passthrough.
  http.all(api("/*"), handle(() => error(404, "NOT_FOUND", "Endpoint not found."))),
];
