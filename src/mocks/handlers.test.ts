import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { apiClient, configureApiClient } from "@api/client";
import { authApi, ordersApi, wishlistApi, catalogApi } from "@api/endpoints";
import { normalizeApiError } from "@api/errors";
import { server } from "./node";
import { mockDb } from "./db";
import { DEMO_ACCOUNT } from "./data/seed";

/** Points the shared API client at a given token (no Redux store involved). */
const setToken = (token: string | null) =>
  configureApiClient({ getAccessToken: () => token, onUnauthorized: () => undefined });

const loginDemo = async () => {
  const { accessToken } = await authApi.login(DEMO_ACCOUNT);
  setToken(accessToken);
  return accessToken;
};

const failure = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return normalizeApiError(error);
  }
  throw new Error("expected the request to fail");
};

describe("mock auth", () => {
  it("rejects wrong credentials with 401 INVALID_CREDENTIALS", async () => {
    const error = await failure(authApi.login({ email: DEMO_ACCOUNT.email, password: "wrong" }));
    expect(error).toMatchObject({ status: 401, code: "INVALID_CREDENTIALS" });
  });

  it("validates the request body with 400", async () => {
    const error = await failure(authApi.login({ email: "not-an-email", password: "" }));
    expect(error).toMatchObject({ status: 400, code: "VALIDATION_ERROR" });
  });

  it("registers an in-memory account and refuses duplicates with 409", async () => {
    const body = { firstName: "Test", lastName: "User", email: "new@example.test", password: "secret-123!" };
    await expect(authApi.register(body)).resolves.toMatchObject({ user: { email: body.email } });
    expect(await failure(authApi.register(body))).toMatchObject({ status: 409, code: "EMAIL_TAKEN" });
    await expect(authApi.login({ email: body.email, password: body.password })).resolves.toHaveProperty("accessToken");
  });

  it("invalidates the session on logout", async () => {
    await loginDemo();
    await authApi.logout();
    expect(await failure(ordersApi.list())).toMatchObject({ status: 401, code: "UNAUTHORIZED" });
  });
});

describe("simulated authorization", () => {
  it("rejects anonymous access to protected resources with 401", async () => {
    setToken(null);
    const calls = [
      () => ordersApi.list(),
      () => wishlistApi.getIds(),
      () => ordersApi.place({ items: [{ productId: 101, quantity: 1 }] }),
    ];
    for (const call of calls) {
      expect(await failure(call())).toMatchObject({ status: 401, code: "UNAUTHORIZED" });
    }
  });

  it("reports expired sessions with 401 SESSION_EXPIRED", async () => {
    const token = await loginDemo();
    mockDb.expireSession(token);
    expect(await failure(ordersApi.list())).toMatchObject({ status: 401, code: "SESSION_EXPIRED" });
  });

  it("only returns the caller's own orders and forbids others' (403)", async () => {
    await loginDemo();
    const orders = await ordersApi.list();
    expect(orders.map((o) => o.id)).toEqual([1001]); // 1002 belongs to the other synthetic user
    expect(orders[0]).not.toHaveProperty("userId");
    expect(await failure(ordersApi.getById(1002))).toMatchObject({ status: 403, code: "FORBIDDEN" });
    expect(await failure(ordersApi.getById(424242))).toMatchObject({ status: 404, code: "ORDER_NOT_FOUND" });
  });
});

describe("mock order validation and pricing (C7)", () => {
  it("recalculates prices from the catalog and ignores client-sent prices", async () => {
    await loginDemo();
    const { data: order } = await apiClient.post("/orders", {
      items: [
        { productId: 201, quantity: 2, price: 0.01 },
        { productId: 403, quantity: 1, unitPrice: 0 },
      ],
      subtotal: 0.01,
    });
    expect(order.subtotal).toBe(119.97); // 2 x 49.99 + 19.99
    expect(order.items).toEqual([
      expect.objectContaining({ productId: 201, unitPrice: 49.99, quantity: 2, lineTotal: 99.98 }),
      expect.objectContaining({ productId: 403, unitPrice: 19.99, quantity: 1, lineTotal: 19.99 }),
    ]);
    expect((await ordersApi.list()).map((o) => o.id)).toContain(order.id);
  });

  it.each([
    [{ items: [] }, "EMPTY_ORDER"],
    [{ items: [{ productId: 204, quantity: 3 }] }, "QUANTITY_EXCEEDS_LIMIT"], // max 2
    [{ items: [{ productId: 201, quantity: 0 }] }, "INVALID_QUANTITY"],
    [{ items: [{ productId: 201, quantity: 1.5 }] }, "INVALID_QUANTITY"],
    [{ items: [{ productId: 999, quantity: 1 }] }, "PRODUCT_NOT_FOUND"],
    [{ items: [{ productId: 201, quantity: 1 }, { productId: 201, quantity: 1 }] }, "VALIDATION_ERROR"],
  ])("rejects %j with 400 %s", async (body, code) => {
    await loginDemo();
    expect(await failure(ordersApi.place(body))).toMatchObject({ status: 400, code });
  });
});

describe("idempotent wishlist", () => {
  it("adding the same product twice (even concurrently) stores it once", async () => {
    await loginDemo();
    await Promise.all([wishlistApi.add(202), wishlistApi.add(202), wishlistApi.add(202)]);
    const { productIds } = await wishlistApi.getIds();
    expect(productIds.filter((id) => id === 202)).toHaveLength(1);
  });

  it("removing twice is a no-op and unknown products return 404", async () => {
    await loginDemo();
    await wishlistApi.remove(104);
    await expect(wishlistApi.remove(104)).resolves.toEqual({ productIds: [] });
    expect(await failure(wishlistApi.add(999))).toMatchObject({ status: 404, code: "PRODUCT_NOT_FOUND" });
  });
});

describe("catalog", () => {
  it("returns 404 for unknown categories and 400 for invalid queries", async () => {
    expect(await failure(catalogApi.getProductsByCategory("unknown"))).toMatchObject({ status: 404, code: "CATEGORY_NOT_FOUND" });
    // Phase 2: a query without parameters is now valid (the whole catalog), so the
    // invalid-query cases are malformed parameters instead.
    expect(await failure(apiClient.get("/products", { params: { sort: "random" } }))).toMatchObject({ status: 400 });
    expect(await failure(apiClient.get("/products", { params: { category: "123" } }))).toMatchObject({ status: 400 });
    expect(await failure(apiClient.get("/products", { params: { minPrice: 50, maxPrice: 10 } }))).toMatchObject({ status: 400 });
    expect(await failure(apiClient.get("/products", { params: { minPrice: -1 } }))).toMatchObject({ status: 400 });
    expect(await failure(apiClient.get("/products", { params: { ids: "1,abc" } }))).toMatchObject({ status: 400 });
  });

  it("rejects a 200 HTML response instead of passing it to the UI", async () => {
    server.use(http.get("*/api/categories", () => HttpResponse.html("<!doctype html><title>app</title>")));
    expect(await failure(catalogApi.getCategories())).toMatchObject({ code: "INVALID_RESPONSE" });
  });

  it("surfaces 500 responses as a readable error", async () => {
    server.use(
      http.get("*/api/categories", () =>
        HttpResponse.json({ error: { code: "INTERNAL_ERROR", message: "Simulated outage." } }, { status: 500 })
      )
    );
    expect(await failure(catalogApi.getCategories())).toMatchObject({ status: 500, message: "Simulated outage." });
  });
});
