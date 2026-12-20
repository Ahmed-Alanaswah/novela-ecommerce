import { chromium, type FullConfig } from "@playwright/test";

/**
 * Dev-server runs only: load the app once before the parallel tests start. After a fresh
 * install Vite optimises dependencies on the first visit and reloads the page; several
 * workers arriving during that re-optimisation can stall. Production-preview runs skip this.
 */
export default async function warmDevServer(config: FullConfig) {
  const { baseURL, channel } = config.projects[0].use;
  const browser = await chromium.launch(channel ? { channel } : {});
  try {
    const page = await browser.newPage();
    await page.goto(baseURL!);
    await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 120_000 });
    // Visit the lazy routes too, so their dependencies are optimised now rather than mid-test.
    for (const path of ["/shop", "/products/101", "/login", "/register", "/cart", "/categories", "/about"]) {
      await page.goto(new URL(path, baseURL).href);
      await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 60_000 });
    }
  } finally {
    await browser.close();
  }
}
