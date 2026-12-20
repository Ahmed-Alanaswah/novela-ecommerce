/**
 * Regression (Phase 3, M1): in Arabic, USD prices rendered as "$US 89.00" because the
 * CLDR string was laid out right-to-left. Every price must now be one left-to-right
 * isolate reading "US$ 89.00", wherever it appears.
 */
import { describe, expect, it } from "vitest";
import { act, screen } from "@testing-library/react";
import i18n from "@i18n/index";
import { setupStore } from "@store/index";
import { cartState, loginAsDemo, renderApp } from "./utils";

const ARABIC_PRICE = /^US\$\u00A0\d{1,3}(,\d{3})*\.\d{2}$/;
const ENGLISH_PRICE = /^\$\d{1,3}(,\d{3})*\.\d{2}$/;

const pricesIn = (root: HTMLElement = document.body) =>
  Array.from(root.querySelectorAll<HTMLElement>("[data-price]"));

const expectIsolatedPrices = (pattern: RegExp, root?: HTMLElement) => {
  const prices = pricesIn(root);
  expect(prices.length).toBeGreaterThan(0);
  for (const element of prices) {
    expect(element.tagName).toBe("BDI");
    expect(element).toHaveAttribute("dir", "ltr");
    expect(element.textContent).toMatch(pattern);
  }
  return prices;
};

/** The product's own <article>; related-product cards are articles too and may load first. */
const productArticle = (heading: HTMLElement) => {
  const article = heading.closest("article");
  if (!article) throw new Error("The product heading is not inside an <article>.");
  return article;
};

const inArabic = () => act(() => i18n.changeLanguage("ar"));

describe("prices in Arabic (right-to-left)", () => {
  it("product cards and product details", async () => {
    await inArabic();
    renderApp("/products/204");
    const article = productArticle(await screen.findByRole("heading", { level: 1, name: "قميص خارجي مُبطّن" }));
    expect(expectIsolatedPrices(ARABIC_PRICE, article).map((p) => p.textContent)).toEqual(["US$\u00A099.00"]);
    // Related products are product cards.
    await screen.findAllByRole("heading", { level: 3 });
    expectIsolatedPrices(ARABIC_PRICE);
  });

  it("cart lines, line totals, order summary and the confirmation sentence", async () => {
    await inArabic();
    const store = setupStore({ cart: cartState({ 204: 2 }) });
    await loginAsDemo(store);
    const { user } = renderApp("/cart", { store });
    const subtotal = await screen.findByTestId("cart-subtotal");
    expect(subtotal.querySelector("bdi[dir=ltr]")?.textContent).toBe("US$\u00A0198.00");
    // Unit price, line total and subtotal.
    expect(expectIsolatedPrices(ARABIC_PRICE).map((p) => p.textContent)).toEqual([
      "US$\u00A099.00",
      "US$\u00A0198.00",
      "US$\u00A0198.00",
    ]);

    await user.click(screen.getByRole("button", { name: "إتمام الطلب" }));
    const dialog = await screen.findByRole("dialog");
    // Inside a translated sentence the price is wrapped in LRI … PDI.
    expect(dialog.textContent).toContain("\u2066US$\u00A0198.00\u2069");
  });

  it("order list and order details", async () => {
    await inArabic();
    const store = setupStore();
    await loginAsDemo(store);
    const list = renderApp("/account/orders", { store });
    await screen.findByText(/1001/);
    expect(expectIsolatedPrices(ARABIC_PRICE).map((p) => p.textContent)).toEqual(["US$\u00A089.97"]);
    list.unmount();

    renderApp("/account/orders/1001", { store });
    const heading = await screen.findByRole("heading", { level: 1, name: "الطلب رقم 1001" });
    const section = heading.closest("section")!;
    // Two unit prices, two line totals and the order total.
    expect(expectIsolatedPrices(ARABIC_PRICE, section).map((p) => p.textContent)).toEqual([
      "US$\u00A049.99",
      "US$\u00A049.99",
      "US$\u00A019.99",
      "US$\u00A039.98",
      "US$\u00A089.97",
    ]);
  });
});

describe("prices in English", () => {
  it("use the same isolated element with the narrow dollar sign", async () => {
    renderApp("/products/204");
    const article = productArticle(await screen.findByRole("heading", { level: 1, name: "Quilted Overshirt" }));
    expect(expectIsolatedPrices(ENGLISH_PRICE, article).map((p) => p.textContent)).toEqual([
      "$99.00",
    ]);
  });
});
