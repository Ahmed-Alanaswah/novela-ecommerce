import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll } from "vitest";
import { act, cleanup, configure } from "@testing-library/react";
import { server } from "@mocks/node";
import { enableMockPersistence, resetMockDb } from "@mocks/db";
import { setApiReadiness } from "@api/client";
import i18n, { initI18n } from "@i18n/index";
import { requestLog } from "./requestLog";

// --- jsdom gaps used by Radix UI, sonner and the theme provider -------------
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
Element.prototype.scrollIntoView ??= () => {};
// jsdom 26 does not implement the Pointer Capture API (set/has/releasePointerCapture).
// Radix checks for capture and sonner calls `setPointerCapture` when a toast is pressed,
// so a click on a toast action threw "setPointerCapture is not a function". This
// minimal implementation tracks captured pointer ids per element, like a browser.
const capturedPointers = new WeakMap<Element, Set<number>>();
Element.prototype.setPointerCapture ??= function (this: Element, pointerId: number) {
  if (!capturedPointers.has(this)) capturedPointers.set(this, new Set());
  capturedPointers.get(this)!.add(pointerId);
};
Element.prototype.hasPointerCapture ??= function (this: Element, pointerId: number) {
  return capturedPointers.get(this)?.has(pointerId) ?? false;
};
Element.prototype.releasePointerCapture ??= function (this: Element, pointerId: number) {
  capturedPointers.get(this)?.delete(pointerId);
};
window.scrollTo = () => {};

// Tests run in English unless a test switches language itself.
initI18n("en");

// Lazy routes are compiled on first use; give the first render some headroom.
configure({ asyncUtilTimeout: 5_000 });

// React development warnings that point at real defects fail the test that caused them
// (for example a component that cannot take the ref a Radix primitive passes to it).
const REACT_DEFECTS = [/cannot be given refs/, /Each child in a list should have a unique "key"/, /Cannot update a component .* while rendering a different component/];
const reactDefects: string[] = [];
const originalConsoleError = console.error.bind(console);
console.error = (...args: unknown[]) => {
  const text = args.map(String).join(" ");
  if (REACT_DEFECTS.some((pattern) => pattern.test(text))) reactDefects.push(text.split("\n")[0]);
  originalConsoleError(...args);
};

beforeAll(() => {
  // Any request without a handler fails the test instead of hitting the network.
  server.listen({ onUnhandledRequest: "error" });
  server.events.on("request:start", ({ request }) => {
    const url = new URL(request.url);
    requestLog.push(`${request.method} ${url.pathname}${url.search}`);
  });
});

afterEach(async () => {
  cleanup();
  const defects = reactDefects.splice(0);
  if (defects.length) throw new Error(`React reported defects during this test:\n${defects.join("\n")}`);
  server.resetHandlers();
  enableMockPersistence(null);
  resetMockDb();
  setApiReadiness(Promise.resolve());
  requestLog.length = 0;
  localStorage.clear();
  document.documentElement.className = "";
  if (i18n.language !== "en") await act(() => i18n.changeLanguage("en"));
});

afterAll(() => server.close());
