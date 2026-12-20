/** Cart, wishlist, header counters, demo reset and demo-data persistence. */
import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import { setupStore } from "@store/index";
import { DEMO_STATE_KEY, enableMockPersistence, mockDb, resetDemoData, resetMockDb } from "@mocks/db";
import { authApi, ordersApi, configureApiClient } from "@api/index";
import { cartState, loginAsDemo, renderApp } from "./utils";

const memoryStorage = () => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
};

describe("header counters", () => {
  it("counts cart units and names the count for screen readers", async () => {
    const { user } = renderApp("/shop/home");
    expect(await screen.findByRole("link", { name: "Cart, 0 items" })).toBeInTheDocument();
    const card = (await screen.findByText("Ceramic Bud Vase")).closest("article")!;
    await user.click(within(card).getByRole("button", { name: /add to cart/i }));
    expect(screen.getByRole("link", { name: "Cart, 1 item" })).toBeInTheDocument();
    await user.click(within(card).getByRole("button", { name: /add to cart/i }));
    expect(screen.getByRole("link", { name: "Cart, 2 items" })).toBeInTheDocument();
  });

  it("shows the wishlist count only to signed-in users", async () => {
    const store = setupStore();
    await loginAsDemo(store);
    renderApp("/about", { store });
    expect(await screen.findByRole("link", { name: "Wishlist, 1 item" })).toBeInTheDocument();
  });
});

describe("cart", () => {
  it("removes a line and can undo the removal", async () => {
    const { user, store } = renderApp("/cart", { preloadedState: { cart: cartState({ 201: 2, 403: 1 }) } });
    await user.click(await screen.findByRole("button", { name: "Remove Oxford Cotton Shirt from cart" }));
    expect(store.getState().cart.items).toEqual({ 403: 1 });
    await user.click(await screen.findByRole("button", { name: "Undo" }));
    await waitFor(() => expect(store.getState().cart.items).toEqual({ 201: 2, 403: 1 }));
    expect(await screen.findByText("Oxford Cotton Shirt")).toBeInTheDocument();
  });

  it("changes a quantity within the product limit", async () => {
    const { user, store } = renderApp("/cart", { preloadedState: { cart: cartState({ 403: 1 }) } });
    const select = await screen.findByLabelText(/quantity/i);
    expect(within(select).getAllByRole("option")).toHaveLength(5);
    await user.selectOptions(select, "3");
    expect(store.getState().cart.items[403]).toBe(3);
    expect(screen.getByTestId("cart-subtotal")).toHaveTextContent("$59.97");
  });

  it("drops unavailable products from a persisted cart", async () => {
    const { store } = renderApp("/cart", { preloadedState: { cart: cartState({ 105: 1, 403: 1 }) } });
    await screen.findByText("Wool Beanie");
    expect(store.getState().cart.items).toEqual({ 403: 1 });
  });
});

describe("wishlist", () => {
  it("lists saved products and removes them", async () => {
    const store = setupStore();
    await loginAsDemo(store);
    const { user } = renderApp("/wishlist", { store });
    expect(await screen.findByText("Wide-Leg Trousers")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove Wide-Leg Trousers from wishlist" }));
    expect(await screen.findByText("Your wishlist is empty")).toBeInTheDocument();
    expect(mockDb.wishlistIds(1)).toEqual([]);
  });

  it("asks anonymous visitors to log in instead of saving", async () => {
    const { user } = renderApp("/shop/home");
    await user.click(await screen.findByTestId("like-503"));
    expect(await screen.findByText("Log in to save items")).toBeInTheDocument();
  });
});

describe("orders", () => {
  it("shows an order's details only to its owner", async () => {
    const store = setupStore();
    await loginAsDemo(store);
    renderApp("/account/orders/1001", { store });
    expect(await screen.findByRole("heading", { level: 1, name: "Order #1001" })).toBeInTheDocument();
    expect(screen.getByText("Oxford Cotton Shirt")).toBeInTheDocument();

    // Order 1002 belongs to the other demo account.
    const other = renderApp("/account/orders/1002", { store });
    expect(await other.findByText("This order belongs to another account.")).toBeInTheDocument();
  });
});

describe("demo reset", () => {
  it("restores the seed data, signs out and empties the cart", async () => {
    const store = setupStore({ cart: cartState({ 201: 1 }) });
    const token = await loginAsDemo(store);
    configureApiClient({ getAccessToken: () => token, onUnauthorized: () => {} });
    await ordersApi.place({ items: [{ productId: 403, quantity: 1 }] });
    expect(mockDb.ordersForUser(1)).toHaveLength(2);

    const view = renderApp("/account", { store });
    await view.user.click(await screen.findByRole("button", { name: "Reset demo data" }));
    const dialog = await screen.findByRole("dialog", { name: "Reset the demo?" });
    await view.user.click(within(dialog).getByRole("button", { name: "Reset demo" }));

    expect(await screen.findByText("Demo data restored.")).toBeInTheDocument();
    expect(store.getState().auth.accessToken).toBeNull();
    expect(store.getState().cart.items).toEqual({});
    expect(mockDb.ordersForUser(1).map((o) => o.id)).toEqual([1001]);
    expect(mockDb.resolveSession(token)).toMatchObject({ ok: false });
  });
});

describe("demo data persistence (mock API)", () => {
  it("keeps demo-account orders and wishlists across a reload, never registered users", async () => {
    const storage = memoryStorage();
    enableMockPersistence(storage);

    const login = await authApi.login({ email: "demo@novela.test", password: (await import("@mocks/data/demoAccounts")).DEMO_ACCOUNT.password });
    configureApiClient({ getAccessToken: () => login.accessToken, onUnauthorized: () => {} });
    const order = await ordersApi.place({ items: [{ productId: 502, quantity: 1 }] });
    expect(storage.data.has(DEMO_STATE_KEY)).toBe(true);
    const saved = storage.data.get(DEMO_STATE_KEY)!;
    expect(saved).not.toMatch(/password|token|email/i);

    await authApi.register({ firstName: "Test", lastName: "Visitor", email: "visitor@example.test", password: "synthetic-pass!" });
    expect(storage.data.get(DEMO_STATE_KEY)).toBe(saved);

    resetMockDb(); // what a page reload does
    expect(mockDb.ordersForUser(1).map((o) => o.id)).toContain(order.id);
    expect(mockDb.findUserByEmail("visitor@example.test")).toBeUndefined();

    resetDemoData();
    expect(storage.data.has(DEMO_STATE_KEY)).toBe(false);
    expect(mockDb.ordersForUser(1).map((o) => o.id)).toEqual([1001]);
  });

  it("ignores corrupted saved data", () => {
    const storage = memoryStorage();
    storage.setItem(DEMO_STATE_KEY, "{not json");
    enableMockPersistence(storage);
    expect(mockDb.ordersForUser(1).map((o) => o.id)).toEqual([1001]);
  });
});
