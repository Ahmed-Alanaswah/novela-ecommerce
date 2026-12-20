/**
 * In-memory mock database.
 *
 * - Deterministic: `resetMockDb()` restores the synthetic seed (used by every test).
 * - Mostly ephemeral: sessions, registered accounts and their data live in memory
 *   only and disappear on reload. When the browser enables persistence
 *   (`enableMockPersistence`), the orders and wishlists of the two *synthetic demo
 *   accounts* are saved to localStorage so a demo survives a reload;
 *   `resetDemoData()` wipes them.
 * - It SIMULATES backend rules (auth, ownership, pricing). Because it runs in the
 *   visitor's own browser it cannot protect anything from that visitor.
 */
import type { ICategory, TOrder, TOrderItem, TProduct, TProductQuery, TUser } from "@types";
import { fromCents, lineTotalCents } from "@utils/money";
import {
  DEMO_USER_IDS,
  seedCategories,
  seedOrders,
  seedProducts,
  seedUsers,
  seedWishlist,
  type SeedOrderLine,
  type SeedUser,
} from "./data/seed";

export const SESSION_TTL_MS = 30 * 60 * 1000;
export const DEMO_STATE_KEY = "novela:demo-data";
const FIRST_ORDER_ID = 2001;

type Session = { userId: number; expiresAt: number };
type StoredOrder = TOrder & { userId: number };

type State = {
  users: SeedUser[];
  sessions: Map<string, Session>;
  wishlist: Map<number, Set<number>>;
  orders: StoredOrder[];
  nextUserId: number;
  nextOrderId: number;
};

type DemoStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const assetUrl = (path: string) =>
  `${(import.meta.env.BASE_URL || "/").replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

const categories: ICategory[] = seedCategories.map((c) => ({ ...c, img: assetUrl(c.img) }));
const products: TProduct[] = seedProducts.map((p) => ({ ...p, img: assetUrl(p.img) }));
const productById = new Map(products.map((p) => [p.id, p]));
const featuredOrder = new Map(products.map((p, index) => [p.id, (p.featured ? 0 : 1000) + index]));

let state: State;
let storage: DemoStorage | null = null;

/** Prices a list of lines strictly from the canonical catalog. */
export const priceOrderLines = (lines: SeedOrderLine[]) => {
  let subtotalCents = 0;
  const items: TOrderItem[] = lines.map(({ productId, quantity }) => {
    const product = productById.get(productId);
    if (!product) throw new Error(`Unknown product ${productId}`);
    const cents = lineTotalCents(product.price, quantity);
    subtotalCents += cents;
    return {
      productId,
      title: product.title,
      img: product.img,
      unitPrice: product.price,
      quantity,
      lineTotal: fromCents(cents),
    };
  });
  return { items, subtotal: fromCents(subtotalCents) };
};

const seedState = (): State => {
  const wishlist = new Map<number, Set<number>>();
  for (const { userId, productId } of seedWishlist) {
    if (!wishlist.has(userId)) wishlist.set(userId, new Set());
    wishlist.get(userId)!.add(productId);
  }
  return {
    users: seedUsers.map((u) => ({ ...u })),
    sessions: new Map(),
    wishlist,
    orders: seedOrders.map((o) => ({
      id: o.id,
      userId: o.userId,
      createdAt: o.createdAt,
      currency: "USD" as const,
      ...priceOrderLines(o.items),
    })),
    nextUserId: 100,
    nextOrderId: FIRST_ORDER_ID,
  };
};

// ---------------- optional persistence (synthetic demo accounts only) ----------------

type PersistedDemoState = {
  version: 1;
  orders: { id: number; userId: number; createdAt: string; items: SeedOrderLine[] }[];
  wishlist: Record<string, number[]>;
};

const isDemoUser = (userId: number) => DEMO_USER_IDS.includes(userId);

const saveDemoState = () => {
  if (!storage) return;
  const data: PersistedDemoState = {
    version: 1,
    // Only orders created during the demo; seed orders are always rebuilt.
    orders: state.orders
      .filter((o) => isDemoUser(o.userId) && o.id >= FIRST_ORDER_ID)
      .map((o) => ({
        id: o.id,
        userId: o.userId,
        createdAt: o.createdAt,
        items: o.items.map(({ productId, quantity }) => ({ productId, quantity })),
      })),
    wishlist: Object.fromEntries(
      DEMO_USER_IDS.map((id) => [String(id), [...(state.wishlist.get(id) ?? [])]])
    ),
  };
  try {
    storage.setItem(DEMO_STATE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or blocked: the demo keeps working in memory.
  }
};

const isPositiveInt = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0;

/** Applies previously saved demo data, ignoring anything malformed or unknown. */
const loadDemoState = () => {
  if (!storage) return;
  let parsed: unknown;
  try {
    parsed = JSON.parse(storage.getItem(DEMO_STATE_KEY) ?? "null");
  } catch {
    return;
  }
  if (typeof parsed !== "object" || parsed === null || (parsed as PersistedDemoState).version !== 1) {
    return;
  }
  const data = parsed as PersistedDemoState;
  for (const [key, ids] of Object.entries(data.wishlist ?? {})) {
    const userId = Number(key);
    if (!isDemoUser(userId) || !Array.isArray(ids)) continue;
    state.wishlist.set(userId, new Set(ids.filter((id) => isPositiveInt(id) && productById.has(id))));
  }
  for (const order of Array.isArray(data.orders) ? data.orders : []) {
    const valid =
      isPositiveInt(order?.id) &&
      order.id >= FIRST_ORDER_ID &&
      isDemoUser(order.userId) &&
      typeof order.createdAt === "string" &&
      Array.isArray(order.items) &&
      order.items.length > 0 &&
      order.items.every((l) => productById.has(l?.productId) && isPositiveInt(l?.quantity));
    if (!valid || state.orders.some((o) => o.id === order.id)) continue;
    state.orders.push({
      id: order.id,
      userId: order.userId,
      createdAt: order.createdAt,
      currency: "USD",
      ...priceOrderLines(order.items),
    });
    state.nextOrderId = Math.max(state.nextOrderId, order.id + 1);
  }
};

export const resetMockDb = () => {
  state = seedState();
  loadDemoState();
};

/** Opt-in persistence used by the browser demo (never by default, never in tests unless asked). */
export const enableMockPersistence = (target: DemoStorage | null) => {
  storage = target;
  resetMockDb();
};

/** Clears saved demo orders/wishlists and all sessions, restoring the seed. */
export const resetDemoData = () => {
  storage?.removeItem(DEMO_STATE_KEY);
  state = seedState();
};

resetMockDb();

// ---------------- helpers ----------------

const toPublicUser = ({ id, firstName, lastName, email }: SeedUser): TUser => ({
  id,
  firstName,
  lastName,
  email,
});

const toPublicOrder = (o: StoredOrder): TOrder => ({
  id: o.id,
  items: o.items,
  subtotal: o.subtotal,
  currency: o.currency,
  createdAt: o.createdAt,
});

export const sha256Hex = async (value: string) => {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();

/**
 * Normalizes text for search: case, Latin accents, Arabic diacritics (tashkeel)
 * and common Arabic letter variants (أ/إ/آ → ا, ة → ه, ى → ي).
 */
export const normalizeSearchText = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();

const searchIndex = new Map(
  products.map((p) => [
    p.id,
    normalizeSearchText(
      [p.title.en, p.title.ar, p.description.en, p.description.ar, p.categoryPrefix].join(" ")
    ),
  ])
);

export const mockDb = {
  // ---------- catalog ----------
  categories: () => categories,
  categoryExists: (prefix: string) => categories.some((c) => c.prefix === prefix),
  productsByIds: (ids: number[]) =>
    ids.map((id) => productById.get(id)).filter((p): p is TProduct => Boolean(p)),
  product: (id: number) => productById.get(id),

  /** Filters, searches and sorts the catalog. All criteria are combined with AND. */
  queryProducts(query: TProductQuery) {
    const terms = query.q ? normalizeSearchText(query.q).split(" ").filter(Boolean) : [];
    let result = products.filter((p) => {
      if (query.category && p.categoryPrefix !== query.category) return false;
      if (query.minPrice !== undefined && p.price < query.minPrice) return false;
      if (query.maxPrice !== undefined && p.price > query.maxPrice) return false;
      if (query.featured && !p.featured) return false;
      if (query.isNew && !p.isNew) return false;
      if (terms.length) {
        const haystack = searchIndex.get(p.id)!;
        if (!terms.every((term) => haystack.includes(term))) return false;
      }
      return true;
    });
    const sort = query.sort ?? "featured";
    result = [...result].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price || a.id - b.id;
        case "price-desc":
          return b.price - a.price || a.id - b.id;
        case "newest":
          return b.addedAt.localeCompare(a.addedAt) || a.id - b.id;
        default:
          return featuredOrder.get(a.id)! - featuredOrder.get(b.id)!;
      }
    });
    return query.limit ? result.slice(0, query.limit) : result;
  },

  /** Other products from the same category, featured first. */
  relatedProducts(id: number, limit = 4) {
    const product = productById.get(id);
    if (!product) return [];
    return this.queryProducts({ category: product.categoryPrefix })
      .filter((p) => p.id !== id)
      .slice(0, limit);
  },

  // ---------- users & sessions ----------
  findUserByEmail: (email: string) =>
    state.users.find((u) => u.email === normalizeEmail(email)),

  async verifyCredentials(email: string, password: string) {
    const user = this.findUserByEmail(email);
    if (!user) return null;
    return user.passwordDigest === (await sha256Hex(password)) ? toPublicUser(user) : null;
  },

  async createUser(input: { firstName: string; lastName: string; email: string; password: string }) {
    const user: SeedUser = {
      id: state.nextUserId++,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: normalizeEmail(input.email),
      passwordDigest: await sha256Hex(input.password),
    };
    state.users.push(user);
    return toPublicUser(user);
  },

  createSession(userId: number, now = Date.now()) {
    const token = `mock_${crypto.randomUUID()}`;
    const expiresAt = now + SESSION_TTL_MS;
    state.sessions.set(token, { userId, expiresAt });
    return { token, expiresAt };
  },

  /** Returns the session, or a reason why the token is not usable. */
  resolveSession(token: string | null, now = Date.now()) {
    if (!token) return { ok: false as const, reason: "UNAUTHORIZED" as const };
    const session = state.sessions.get(token);
    if (!session) return { ok: false as const, reason: "UNAUTHORIZED" as const };
    if (session.expiresAt <= now) {
      state.sessions.delete(token);
      return { ok: false as const, reason: "SESSION_EXPIRED" as const };
    }
    return { ok: true as const, userId: session.userId };
  },

  deleteSession: (token: string) => state.sessions.delete(token),

  /** Test/demo helper: forces a session to be expired. */
  expireSession(token: string) {
    const session = state.sessions.get(token);
    if (session) session.expiresAt = 0;
  },

  // ---------- wishlist (a Set per user => duplicates are impossible) ----------
  wishlistIds: (userId: number) => [...(state.wishlist.get(userId) ?? [])],
  addToWishlist(userId: number, productId: number) {
    if (!state.wishlist.has(userId)) state.wishlist.set(userId, new Set());
    state.wishlist.get(userId)!.add(productId);
    if (isDemoUser(userId)) saveDemoState();
    return this.wishlistIds(userId);
  },
  removeFromWishlist(userId: number, productId: number) {
    state.wishlist.get(userId)?.delete(productId);
    if (isDemoUser(userId)) saveDemoState();
    return this.wishlistIds(userId);
  },

  // ---------- orders ----------
  ordersForUser: (userId: number) =>
    state.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
      .map(toPublicOrder),

  /** Returns the raw order (including owner) so handlers can enforce ownership. */
  findOrder: (id: number) => state.orders.find((o) => o.id === id),
  toPublicOrder,

  createOrder(userId: number, lines: SeedOrderLine[], now = new Date()) {
    const order: StoredOrder = {
      id: state.nextOrderId++,
      userId,
      createdAt: now.toISOString(),
      currency: "USD",
      ...priceOrderLines(lines),
    };
    state.orders.push(order);
    if (isDemoUser(userId)) saveDemoState();
    return toPublicOrder(order);
  },
};
