import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";
import { enableMockPersistence } from "./db";

export const worker = setupWorker(...handlers);

const browserStorage = () => {
  try {
    return window.localStorage;
  } catch {
    return null; // Storage blocked: the demo still works, it just forgets on reload.
  }
};

/**
 * Starts the in-browser mock API. Orders and wishlists of the synthetic demo
 * accounts are restored from localStorage so a demo survives a reload.
 */
export const startMockWorker = async () => {
  enableMockPersistence(browserStorage());
  await worker.start({
    // Images, fonts and the app bundle are served normally; only API calls are mocked.
    onUnhandledRequest: "bypass",
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    quiet: import.meta.env.PROD,
  });
};
