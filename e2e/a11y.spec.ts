import AxeBuilder from "@axe-core/playwright";
import { test, expect, openApp } from "./fixtures";

const pages = [
  ["home", "/"],
  ["shop", "/shop/women?sort=price-asc"],
  ["product", "/products/102"],
  ["categories", "/categories"],
  ["cart-empty", "/cart"],
  ["login", "/login"],
  ["register", "/register"],
  ["about", "/about"],
  ["not-found", "/does-not-exist"],
] as const;

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

const variants = [
  { lang: "en", theme: "light" },
  { lang: "ar", theme: "dark" },
] as const;

for (const { lang, theme } of variants) {
  for (const [name, path] of pages) {
    test(`${name} (${lang}, ${theme}) has no accessibility violations and no horizontal overflow`, async ({ page }) => {
      await openApp(page, path, { lang, theme });
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(400); // let entrance transitions finish before measuring contrast

      // Any finding fails, whatever its impact (WCAG 2.2 A/AA rules plus axe best practices).
      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      const violations = results.violations.map(
        (v) => `${v.impact} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`
      );
      expect(violations).toEqual([]);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test("signed-in pages are accessible too", async ({ page }) => {
  await openApp(page, "/login");
  await page.getByRole("button", { name: "Use Demo Shopper" }).click();
  await page.getByRole("button", { name: /Account menu for Demo Shopper/ }).click();
  await page.getByRole("menuitem", { name: "Orders" }).click();
  await expect(page.getByRole("link", { name: /Order #1001/ })).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(results.violations.map((v) => `${v.impact} ${v.id}`)).toEqual([]);
});

test("keyboard: skip link, menus and dialogs", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "keyboard checks run on desktop");
  await openApp(page, "/about");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);

  // Theme menu opens with the keyboard and closes with Escape, returning focus.
  const themeButton = page.getByRole("button", { name: /^Theme:/ });
  await themeButton.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(themeButton).toBeFocused();

  // The reset dialog traps focus and Escape closes it.
  const reset = page.getByRole("contentinfo").getByRole("button", { name: "Reset demo data" });
  await reset.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 5; i++) await page.keyboard.press("Tab");
  expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(reset).toBeFocused();
});

test("reduced motion disables animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openApp(page, "/");
  const duration = await page.getByRole("heading", { level: 1 }).evaluate(
    (h) => getComputedStyle(h.parentElement!).animationDuration
  );
  expect(parseFloat(duration)).toBeLessThan(0.01);
});
