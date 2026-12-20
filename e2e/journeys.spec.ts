import { test, expect, openApp } from "./fixtures";

test("browse, search, add to cart, sign in with a demo account and place an order", async ({ page, consoleErrors }, info) => {
  const mobile = info.project.name === "mobile";
  await openApp(page, "/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quiet pieces, made to be lived in.");

  // Search (header on desktop, drawer on mobile).
  if (mobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog").getByRole("searchbox").fill("overshirt");
    await page.getByRole("dialog").getByRole("searchbox").press("Enter");
  } else {
    await page.getByRole("searchbox", { name: "Search the catalog" }).fill("overshirt");
    await page.getByRole("searchbox", { name: "Search the catalog" }).press("Enter");
  }
  await expect(page).toHaveURL(/\/shop\?q=overshirt$/);
  await expect(page.getByText("1 product", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Quilted Overshirt" }).click();
  await expect(page).toHaveURL(/\/products\/204$/);
  const product = page.getByRole("article", { name: "Quilted Overshirt" });
  await product.getByLabel("Quantity").selectOption("2");
  await product.getByRole("button", { name: "Add to cart" }).click();
  await expect(product.getByRole("button", { name: "Limit reached" })).toBeDisabled();
  await expect(page.getByRole("link", { name: "Cart, 2 items" })).toBeVisible();

  await page.getByRole("link", { name: "Cart, 2 items" }).click();
  await expect(page.getByTestId("cart-subtotal")).toHaveText("$198.00");
  await page.getByRole("link", { name: "Log in to place your order" }).click();
  await page.getByRole("button", { name: "Use Demo Shopper" }).click();
  await expect(page).toHaveURL(/\/cart$/);

  await page.getByRole("button", { name: "Place order" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm order" }).click();
  await expect(page.getByRole("heading", { name: "Thank you — your order is placed." })).toBeVisible();
  await page.getByRole("link", { name: "View order" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Order #\d+/);
  await expect(page.getByText("2 × $99.00")).toBeVisible();

  expect(consoleErrors).toEqual([]);
});

test("filters are kept in the URL and survive a reload", async ({ page }) => {
  await openApp(page, "/shop/accessories?sort=price-asc&max=40");
  const titles = page.getByRole("article").getByRole("heading", { level: 3 });
  await expect(titles).toHaveText(["Wool Beanie", "Canvas Tote Bag", "Leather Card Holder"]);
  await page.reload();
  await expect(titles).toHaveText(["Wool Beanie", "Canvas Tote Bag", "Leather Card Holder"]);
});

test("demo orders survive a reload until the demo is reset", async ({ page }) => {
  const signIn = async () => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Use Sample Customer" }).click();
    await expect(page).toHaveURL(/\/$/);
  };
  // In-app navigation keeps the memory-only session.
  const openAccountItem = async (item: string) => {
    await page.getByRole("button", { name: /Account menu for Sample Customer/ }).click();
    await page.getByRole("menuitem", { name: item }).click();
  };

  await signIn();
  await page.getByRole("link", { name: "Shop the collection" }).click();
  const vase = page.getByRole("article", { name: "Ceramic Bud Vase" });
  await vase.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: /^Cart, 1 item/ }).click();
  await page.getByRole("button", { name: "Place order" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm order" }).click();
  await expect(page.getByRole("heading", { name: "Thank you — your order is placed." })).toBeVisible();
  const orderId = (await page.getByText(/^Order #\d+ for/).textContent())!.match(/#(\d+)/)![1];

  // A reload restarts the mock API; the demo account's order is restored from storage.
  await page.reload();
  await signIn();
  await openAccountItem("Orders");
  await expect(page.getByRole("link", { name: new RegExp(`Order #${orderId}`) })).toBeVisible();

  await openAccountItem("Profile");
  await page.getByRole("main").getByRole("button", { name: "Reset demo data" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset demo" }).click();
  await expect(page.getByText("Demo data restored.")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("novela:demo-data"))).toBeNull();
});

test("language and theme preferences persist without a flash", async ({ page }) => {
  await openApp(page, "/", { lang: "ar", theme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("قطع هادئة، صُنعت لتُعاش.");

  // The inline script applies both before the app bundle runs.
  await page.route("**/src/main.tsx", (route) => route.abort());
  await page.route(/\/assets\/index-.*\.js$/, (route) => route.abort());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test.describe("when the browser refuses service workers", () => {
  test.use({ serviceWorkers: "block" });

  test("the mock API reports it cannot start and no request leaves the browser", async ({ page }) => {
    const apiRequests: string[] = [];
    // Demo API calls go to /api/*; dev-server module URLs such as /src/api/client.ts do not count.
    page.on("request", (r) => new URL(r.url()).pathname.startsWith("/api/") && apiRequests.push(r.url()));
    await page.goto("/shop");
    await expect(page.getByRole("alert").first()).toContainText("The demo API could not start");
    await expect(page.getByRole("main").getByRole("alert").first()).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-api-status", "unavailable");

    // The notice offers a reload, which is the only way to start the worker again.
    await Promise.all([page.waitForEvent("load"), page.getByRole("button", { name: "Reload page" }).click()]);
    await expect(page.getByRole("alert").first()).toContainText("The demo API could not start");
    expect(apiRequests).toEqual([]);
  });
});
