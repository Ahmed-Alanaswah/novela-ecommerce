import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end and accessibility checks against the production build, served by
 * `vite preview` (or the dev server with PW_SERVER=dev).
 *
 * Browser (PW_CHANNEL):
 * - CI (`CI` set): Playwright's own bundled Chromium (headless shell), installed with
 *   `npx playwright install --with-deps --only-shell chromium`. No installed browser is needed.
 * - Locally: the installed Microsoft Edge (`msedge`), so no download is needed.
 * - `PW_CHANNEL=bundled` forces the bundled Chromium anywhere (after
 *   `npx playwright install --only-shell chromium`); any other value is a Playwright channel
 *   such as `chrome` or `msedge`.
 *
 * PW_PREBUILT=1 serves the existing `dist/` instead of building again (CI builds once).
 */
/** `npm run test:e2e:dev` (or PW_SERVER=dev) runs the same specs against the Vite dev server instead of the production preview. */
const useDev = process.env.PW_SERVER === "dev" || process.env.npm_lifecycle_event === "test:e2e:dev";
const PORT = useDev ? 4181 : 4180;
const requested = process.env.PW_CHANNEL || (process.env.CI ? "bundled" : "msedge");
/** `undefined` = Playwright's bundled Chromium. */
const channel = requested === "bundled" ? undefined : requested;
const prebuilt = process.env.PW_PREBUILT === "1";

export default defineConfig({
  testDir: "./e2e",
  globalSetup: useDev ? "./e2e/warm-dev-server.ts" : undefined,
  fullyParallel: true,
  // Capped: on the Windows machine used for verification, six or more Edge instances at once
  // stalled Service Worker start-up. The dev server also compiles modules on demand.
  // GitHub-hosted Linux runners have 4 vCPUs.
  workers: useDev ? 2 : 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : [["list"]],
  // The dev server compiles modules on first request, so it gets more time.
  timeout: useDev ? 90_000 : 30_000,
  // The first visit installs the mock API's Service Worker, which can take a moment.
  expect: { timeout: useDev ? 20_000 : 10_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    channel,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Edge"], channel } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel } },
  ],
  webServer: {
    command: useDev
      ? `npx vite --port ${PORT} --strictPort`
      : `${prebuilt ? "" : "npm run build && "}npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
