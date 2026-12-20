/**
 * Integration tests: the real route tree, a real Redux store and the shared MSW
 * handlers. Each test documents a verified Phase 0 defect it guards against.
 */
import { describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import { setupStore } from "@store/index";
import { mockDb } from "@mocks/db";
import { DEMO_ACCOUNT } from "@mocks/data/seed";
import { cartState, loginAsDemo, renderApp } from "./utils";
import { requestLog } from "./requestLog";

const hookErrors = (spy: ReturnType<typeof vi.spyOn>) =>
  spy.mock.calls.filter((args: unknown[]) => /hooks/i.test(String(args[0])));

describe("protected and guest routes (C4)", () => {
  it("redirects anonymous users to login without mounting the protected page", async () => {
    const { router } = renderApp("/account/orders");
    expect(await screen.findByText("Please log in to continue.")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
    // The Orders page never rendered, so no request with an undefined user was sent.
    expect(requestLog.filter((r) => r.includes("/orders"))).toEqual([]);
    expect(requestLog.filter((r) => r.includes("undefined"))).toEqual([]);
  });

  it("logs in and returns to the page that required authentication", async () => {
    const consoleError = vi.spyOn(console, "error");
    const { user, router } = renderApp("/account/orders");

    await user.type(await screen.findByLabelText("Email address"), DEMO_ACCOUNT.email);
    await user.type(screen.getByLabelText("Password"), DEMO_ACCOUNT.password);
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Order #1001")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/account/orders");
    expect(hookErrors(consoleError)).toEqual([]);
  });

  it("shows the API error for wrong credentials", async () => {
    const { user } = renderApp("/login");
    await user.type(await screen.findByLabelText("Email address"), DEMO_ACCOUNT.email);
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Incorrect email or password.")).toHaveAttribute("role", "alert");
  });

  it("sends signed-in users away from the login page", async () => {
    const store = setupStore();
    await loginAsDemo(store);
    const { router } = renderApp("/login", { store });
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
  });

  it("logs out from a protected page without crashing (previously showed the 404 page)", async () => {
    const consoleError = vi.spyOn(console, "error");
    const store = setupStore();
    const token = await loginAsDemo(store);
    const { user, router } = renderApp("/account/orders", { store });

    expect(await screen.findByText("Order #1001")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Demo Shopper/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Log out" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    expect(screen.queryByText("Page not found")).not.toBeInTheDocument();
    expect(store.getState().auth.accessToken).toBeNull();
    expect(mockDb.resolveSession(token)).toMatchObject({ ok: false });
    expect(hookErrors(consoleError)).toEqual([]);
  });
});

describe("expired mock session", () => {
  it("clears auth state and asks the user to log in again", async () => {
    const store = setupStore();
    const token = await loginAsDemo(store);
    mockDb.expireSession(token);

    const { router } = renderApp("/account/orders", { store });

    expect(
      await screen.findByText("Your session has expired. Please log in again.")
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
    expect(store.getState().auth.accessToken).toBeNull();
    expect(store.getState().wishlist.itemsId).toEqual([]);
  });
});

describe("cart page", () => {
  it("shows the empty state and fetches nothing when the cart is empty (C5)", async () => {
    renderApp("/cart");
    expect(await screen.findByText("Your cart is empty")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /remove/i })).not.toBeInTheDocument();
    expect(requestLog.filter((r) => r.includes("/products"))).toEqual([]);
  });

  it("shows clamped quantities and a USD subtotal that matches them (C6)", async () => {
    // 204 has maxQuantity 2; a stale persisted quantity of 6 must be clamped.
    renderApp("/cart", { preloadedState: { cart: cartState({ 204: 6 }) } });
    const select = await screen.findByLabelText(/quantity/i);
    expect(select).toHaveValue("2");
    expect(within(select).getAllByRole("option")).toHaveLength(2);
    expect(screen.getByTestId("cart-subtotal")).toHaveTextContent("$198.00");
  });

  it("places an order priced by the API and clears the cart", async () => {
    const store = setupStore({ cart: cartState({ 201: 2 }) });
    await loginAsDemo(store);
    const { user } = renderApp("/cart", { store });

    await user.click(await screen.findByRole("button", { name: "Place order" }));
    await user.click(await screen.findByRole("button", { name: "Confirm order" }));

    expect(await screen.findByText("Thank you — your order is placed.")).toBeInTheDocument();
    expect(store.getState().cart.items).toEqual({});
    const placed = store.getState().orders.placement.lastOrder;
    expect(placed).toMatchObject({ subtotal: 99.98, currency: "USD" });
    const post = requestLog.find((r) => r.startsWith("POST /api/orders"));
    expect(post).toBeDefined();
  });

  it("asks anonymous visitors to log in instead of placing an order", async () => {
    renderApp("/cart", { preloadedState: { cart: cartState({ 201: 1 }) } });
    expect(await screen.findByText("Log in to place your order")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Place order" })).not.toBeInTheDocument();
  });
});

describe("product listing", () => {
  it("disables 'Add to cart' once the quantity limit is reached (C6)", async () => {
    const { user, store } = renderApp("/shop/men");
    const title = await screen.findByText("Quilted Overshirt"); // maxQuantity 2
    const card = title.closest("article")!;
    const button = within(card).getByRole("button", { name: /add to cart/i });

    await user.click(button);
    await waitFor(() => expect(within(card).getByRole("button", { name: /add to cart/i })).toBeEnabled());
    await user.click(within(card).getByRole("button", { name: /add to cart/i }));

    await waitFor(() =>
      expect(within(card).getByRole("button", { name: "Limit reached" })).toBeDisabled()
    );
    expect(store.getState().cart.items[204]).toBe(2);
  });

  it("does not request the wishlist for anonymous visitors", async () => {
    renderApp("/shop/men");
    await screen.findByText("Quilted Overshirt");
    expect(requestLog.filter((r) => r.includes("/wishlist"))).toEqual([]);
  });

  it("toggling a like rapidly never creates duplicate wishlist entries", async () => {
    const store = setupStore();
    await loginAsDemo(store);
    const { user } = renderApp("/shop/men", { store });
    const like = await screen.findByTestId("like-202");

    await user.click(like);
    await user.click(like);
    await user.click(like);

    await waitFor(() => expect(store.getState().wishlist.pendingIds).toEqual([]));
    const ids = mockDb.wishlistIds(1);
    expect(ids.filter((id) => id === 202).length).toBeLessThanOrEqual(1);
    expect(new Set(store.getState().wishlist.itemsId).size).toBe(
      store.getState().wishlist.itemsId.length
    );
  });

  it("shows a clear error for an unknown category instead of an empty grid", async () => {
    renderApp("/shop/unknown");
    expect(await screen.findByText("This category does not exist.")).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });
});

describe("error page", () => {
  // The site header, main navigation and footer stay available on error pages.
  const expectSiteChrome = () => {
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getAllByRole("main")).toHaveLength(1);
  };

  it("shows 'Page not found' only for unknown routes, inside the site layout", async () => {
    renderApp("/this-route-does-not-exist");
    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
    expectSiteChrome();
  });

  it("shows 'Invalid request' for malformed category slugs", async () => {
    renderApp("/shop/123");
    expect(await screen.findByRole("heading", { level: 1, name: "Invalid request" })).toBeInTheDocument();
    expectSiteChrome();
  });

  it.each(["/products/abc", "/account/orders/abc"])(
    "shows 'Invalid request' for the malformed id in %s",
    async (path) => {
      renderApp(path);
      expect(await screen.findByRole("heading", { level: 1, name: "Invalid request" })).toBeInTheDocument();
      expectSiteChrome();
    }
  );
});

describe("legacy (Phase 1) URLs", () => {
  it.each([
    ["/category/products/men", "/shop/men"],
    ["/category", "/categories"],
    ["/about-us", "/about"],
  ])("redirects %s to %s", async (from, to) => {
    const { router } = renderApp(from);
    await waitFor(() => expect(router.state.location.pathname).toBe(to));
  });

  it("still rejects malformed legacy category slugs", async () => {
    renderApp("/category/products/123");
    expect(await screen.findByText("Invalid request")).toBeInTheDocument();
  });

  it("sends anonymous visitors from /profile/orders to login, then back to the orders page", async () => {
    const { user, router } = renderApp("/profile/orders");
    await user.type(await screen.findByLabelText("Email address"), DEMO_ACCOUNT.email);
    await user.type(screen.getByLabelText("Password"), DEMO_ACCOUNT.password);
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Order #1001")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/account/orders");
  });
});
