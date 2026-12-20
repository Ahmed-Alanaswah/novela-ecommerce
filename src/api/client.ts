import axios, { AxiosError, AxiosHeaders } from "axios";
import { env } from "@config/env";
import { normalizeApiError } from "./errors";

/**
 * Single Axios instance for the whole app.
 *
 * The client never imports the Redux store (that would create a circular
 * dependency store -> thunks -> client -> store). Instead the store injects
 * two callbacks at startup via `configureApiClient`.
 */
type ApiClientHooks = {
  getAccessToken: () => string | null;
  /** Called when an authenticated request is rejected with 401. */
  onUnauthorized: (reason: "SESSION_EXPIRED" | "UNAUTHORIZED") => void;
};

let hooks: ApiClientHooks = {
  getAccessToken: () => null,
  onUnauthorized: () => undefined,
};

export const configureApiClient = (next: ApiClientHooks) => {
  hooks = next;
};

/**
 * Requests wait for this promise before they are sent. In the browser it is the
 * Mock Service Worker start-up: the UI can render immediately, but no request
 * leaves before the mock API can answer it. If the worker fails to start, every
 * request is rejected locally (`MOCK_API_UNAVAILABLE`) instead of being sent to
 * whatever server happens to be at the API URL.
 */
let ready: Promise<unknown> = Promise.resolve();

export type ApiStatus = "starting" | "ready" | "unavailable";
let status: ApiStatus = "ready";
const statusListeners = new Set<() => void>();
const setStatus = (next: ApiStatus) => {
  status = next;
  // Exposed on <html data-api-status> so end-to-end tests (and anyone debugging the
  // demo) can tell when the mock API is really ready, instead of guessing.
  if (typeof document !== "undefined") document.documentElement.dataset.apiStatus = next;
  statusListeners.forEach((listener) => listener());
};

/** For `useSyncExternalStore`: lets the UI explain when the demo API cannot start. */
export const getApiStatus = () => status;
export const subscribeApiStatus = (listener: () => void) => {
  statusListeners.add(listener);
  return () => statusListeners.delete(listener);
};

export const setApiReadiness = (promise: Promise<unknown>) => {
  ready = promise;
  setStatus("starting");
  promise.then(
    () => setStatus("ready"),
    () => setStatus("unavailable")
  );
};

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use(async (config) => {
  try {
    await ready;
  } catch {
    throw new AxiosError(
      "The mock API is not available",
      "ERR_MOCK_UNAVAILABLE",
      config
    );
  }
  const token = hooks.getAccessToken();
  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set("Authorization", `Bearer ${token}`);
    config.headers = headers;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    // Every API endpoint answers with JSON (or 204). Anything else - typically the
    // SPA's index.html served when the mock API is not running - is rejected here,
    // so components never receive a string where they expect data.
    const contentType = String(response.headers["content-type"] ?? "");
    if (response.status !== 204 && !contentType.includes("application/json")) {
      return Promise.reject(
        new AxiosError(
          "Unexpected non-JSON response",
          "ERR_INVALID_RESPONSE",
          response.config,
          response.request,
          response
        )
      );
    }
    return response;
  },
  (error) => {
    const normalized = normalizeApiError(error);
    const sentToken = Boolean(
      AxiosHeaders.from(error?.config?.headers).get("Authorization")
    );
    // Only an authenticated request can "lose" its session. A 401 from the
    // login endpoint (wrong password) must not log anybody out.
    if (normalized.status === 401 && sentToken) {
      hooks.onUnauthorized(
        normalized.code === "SESSION_EXPIRED" ? "SESSION_EXPIRED" : "UNAUTHORIZED"
      );
    }
    return Promise.reject(error);
  }
);
