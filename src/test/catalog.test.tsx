/** Product discovery: search, filters, sorting and URL synchronisation. */
import { describe, expect, it } from "vitest";
import { act, screen, waitFor, within } from "@testing-library/react";
import i18n from "@i18n/index";
import { renderApp } from "./utils";
import { requestLog } from "./requestLog";
import { http, HttpResponse } from "msw";
import { server } from "@mocks/node";

const gridTitles = async () => {
  const articles = await screen.findAllByRole("article");
  return articles.map((a) => within(a).getByRole("heading", { level: 3 }).textContent);
};

describe("search", () => {
  it("searches from the header and lists matching products in the shop", async () => {
    const { user, router } = renderApp("/");
    const search = await screen.findByRole("searchbox", { name: "Search the catalog" });
    await user.type(search, "linen{Enter}");

    await waitFor(() => expect(router.state.location.pathname).toBe("/shop"));
    expect(router.state.location.search).toBe("?q=linen");
    expect(await screen.findByText("3 products")).toBeInTheDocument();
    expect(await gridTitles()).toEqual(
      expect.arrayContaining(["Linen Wrap Dress", "Linen Camp Shirt", "Linen Throw Blanket"])
    );
    expect(screen.queryByText("Merino Crew Sweater")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("All products");
  });

  it("matches Arabic search terms regardless of diacritics", async () => {
    await act(() => i18n.changeLanguage("ar"));
    renderApp("/shop?q=كتان");
    expect(await screen.findByText("فستان كتّان ملفوف")).toBeInTheDocument();
    expect(await screen.findAllByRole("article")).toHaveLength(3);
  });

  it("shows an empty state and clears the filters", async () => {
    const { user, router } = renderApp("/shop/men?q=zzzz");
    expect(await screen.findByText("Nothing matches these filters")).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Clear filters" })[0]);
    await waitFor(() => expect(router.state.location.pathname).toBe("/shop"));
    expect(await screen.findByText("24 products")).toBeInTheDocument();
  });
});

describe("filters and sorting", () => {
  it("applies category, price range and sort from the URL", async () => {
    renderApp("/shop/men?min=50&max=100&sort=price-asc");
    expect(await screen.findByRole("heading", { level: 1, name: "Men" })).toBeInTheDocument();
    await screen.findByText("4 products");
    expect(await gridTitles()).toEqual(["Linen Camp Shirt", "Tapered Chinos", "Merino Crew Sweater", "Quilted Overshirt"]);
    expect(requestLog).toContain("GET /api/products?category=men&minPrice=50&maxPrice=100&sort=price-asc");
  });

  it("writes the chosen sort order to the URL", async () => {
    const { user, router } = renderApp("/shop/kids");
    await screen.findByText("4 products");
    await user.selectOptions(screen.getByLabelText("Sort by"), "price-desc");
    await waitFor(() => expect(router.state.location.search).toBe("?sort=price-desc"));
    await waitFor(async () => expect((await gridTitles())[0]).toBe("Knit Cardigan"));
  });

  it("commits a typed price range when the field loses focus", async () => {
    const { user, router } = renderApp("/shop");
    await screen.findByText("24 products");
    await user.type(screen.getByLabelText("Maximum price"), "25");
    await user.tab();
    await waitFor(() => expect(router.state.location.search).toBe("?max=25"));
    expect(await screen.findByText("4 products")).toBeInTheDocument();
  });

  it("flags a conflicting price range and does not send it", async () => {
    renderApp("/shop?min=100&max=10");
    expect(await screen.findByText("The minimum price must not be higher than the maximum.")).toBeInTheDocument();
    expect(await screen.findByText("24 products")).toBeInTheDocument();
    expect(requestLog.some((r) => r.includes("minPrice"))).toBe(false);
  });

  it("keeps the search when switching category", async () => {
    const { user, router } = renderApp("/shop?q=shirt");
    await screen.findByText("3 products");
    await user.click(screen.getByRole("link", { name: "Men" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/shop/men"));
    expect(router.state.location.search).toBe("?q=shirt");
    expect(await screen.findByText("3 products")).toBeInTheDocument();
  });

  it("filters new arrivals", async () => {
    renderApp("/shop?new=1");
    expect(await screen.findByRole("heading", { level: 1, name: "New in" })).toBeInTheDocument();
    expect(await screen.findByText("6 products")).toBeInTheDocument();
  });

  it("announces the number of results to screen readers", async () => {
    renderApp("/shop/home");
    await waitFor(() => expect(screen.getByText("5 products found.")).toBeInTheDocument());
  });
});

describe("listing errors", () => {
  it("retries a failed listing request from the error state", async () => {
    // The first catalog request fails; the retry reaches the real handler.
    server.use(
      http.get(
        "*/api/products",
        () => HttpResponse.json({ error: { code: "INTERNAL_ERROR", message: "Simulated outage." } }, { status: 500 }),
        { once: true }
      )
    );
    const { user } = renderApp("/shop/men");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong on our side");
    await user.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("5 products")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("offers no retry when the URL itself is the problem", async () => {
    renderApp("/shop/unknown");
    const alert = await screen.findByRole("alert");
    expect(within(alert).queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });
});
