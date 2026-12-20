import { test as base, expect, type Page } from "@playwright/test";

/** Opens a page with a chosen language/theme and waits for the in-browser mock API. */
export const openApp = async (
  page: Page,
  path: string,
  { lang = "en", theme = "light" }: { lang?: "en" | "ar"; theme?: "light" | "dark" | "system" } = {}
) => {
  await page.addInitScript(
    ([l, t]) => {
      if (!sessionStorage.getItem("e2e:prefs")) {
        localStorage.setItem("novela:lang", l);
        localStorage.setItem("novela:theme", t);
        sessionStorage.setItem("e2e:prefs", "1");
      }
    },
    [lang, theme]
  );
  await page.goto(path);
  await waitForApp(page);
};

/**
 * Waits until the app has rendered and the in-browser mock API has really started
 * (`<html data-api-status="ready">`, set by the API client). A failed start
 * ("unavailable") fails fast with a clear message instead of a later timeout.
 */
export const waitForApp = async (page: Page) => {
  const handle = await page.waitForFunction(() => {
    const status = document.documentElement.dataset.apiStatus;
    const rendered = (document.getElementById("root")?.childElementCount ?? 0) > 0;
    return rendered && (status === "ready" || status === "unavailable") ? status : false;
  });
  const status = await handle.jsonValue();
  if (status !== "ready") throw new Error(`The demo API did not start (status: ${status}).`);
};

export const test = base.extend<{ consoleErrors: string[] }>({
  // Playwright's fixture callback is named `use`; it is not a React hook.
  consoleErrors: async ({ page }, provide) => {
    const errors: string[] = [];
    page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
    page.on("pageerror", (err) => errors.push(err.message));
    await provide(errors);
  },
});

export { expect };
