/** Product details route. */
import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import { renderApp } from "./utils";

describe("product details", () => {
  it("shows the product, its limit and related products from the same category", async () => {
    renderApp("/products/204");
    expect(await screen.findByRole("heading", { level: 1, name: "Quilted Overshirt" })).toBeInTheDocument();
    expect(screen.getByText("$99.00")).toBeInTheDocument();
    expect(screen.getByText("Limit 2 per order")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Quilted Overshirt" })).toBeInTheDocument();

    const related = await screen.findByRole("region", { name: "You may also like" });
    const titles = (await within(related).findAllByRole("article")).map(
      (a) => within(a).getByRole("heading", { level: 3 }).textContent
    );
    expect(titles).toHaveLength(4);
    expect(titles).not.toContain("Quilted Overshirt");
    expect(titles).toEqual(expect.arrayContaining(["Merino Crew Sweater"]));
  });

  it("adds the chosen quantity, never more than the limit", async () => {
    const { user, store } = renderApp("/products/204");
    await screen.findByRole("heading", { level: 1, name: "Quilted Overshirt" });
    const quantity = screen.getByLabelText("Quantity");
    expect(within(quantity).getAllByRole("option")).toHaveLength(2);
    await user.selectOptions(quantity, "2");
    const main = screen.getByRole("article", { name: "Quilted Overshirt" });
    await user.click(within(main).getByRole("button", { name: /add to cart/i }));

    expect(store.getState().cart.items[204]).toBe(2);
    expect(await within(main).findByRole("button", { name: "Limit reached" })).toBeDisabled();
    expect(within(main).getByRole("link", { name: "2 in your cart" })).toHaveAttribute("href", "/cart");
  });

  it("cannot add an out-of-stock product", async () => {
    renderApp("/products/105");
    await screen.findByRole("heading", { level: 1, name: "Silk Slip Skirt" });
    const main = screen.getByRole("article", { name: "Silk Slip Skirt" });
    expect(within(main).getByRole("button", { name: "Unavailable" })).toBeDisabled();
    expect(within(main).getByText("Out of stock")).toBeInTheDocument();
  });

  it("shows a not-found state for an unknown product", async () => {
    renderApp("/products/999");
    expect(await screen.findAllByText("Product not found")).not.toHaveLength(0);
    expect(screen.getByRole("link", { name: "Continue shopping" })).toHaveAttribute("href", "/shop");
  });

  it("is reached from a product card", async () => {
    const { user, router } = renderApp("/shop/home");
    await user.click(await screen.findByRole("link", { name: "Ceramic Bud Vase" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/products/503"));
    expect(await screen.findByRole("heading", { level: 1, name: "Ceramic Bud Vase" })).toBeInTheDocument();
  });
});
