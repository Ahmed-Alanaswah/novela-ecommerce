/**
 * Centralized, typed access to build-time environment variables.
 * Only `VITE_*` variables are exposed to the browser bundle — never put secrets here.
 */
const readBoolean = (value: string | undefined, fallback: boolean) => {
  if (value === undefined || value === "") return fallback;
  return value === "true" || value === "1";
};

export type MockLatency = number | "realistic";

/** See `mockLatency` below and docs/MOCK-API.md for the measurement behind this default. */
const DEFAULT_MOCK_LATENCY: MockLatency = 0;

const readLatency = (value: string | undefined, fallback: MockLatency): MockLatency => {
  if (value === undefined || value.trim() === "") return fallback;
  if (value.trim() === "realistic") return "realistic";
  const ms = Number(value);
  return Number.isInteger(ms) && ms >= 0 && ms <= 5_000 ? ms : fallback;
};

export const env = {
  /** Base URL of the (mock) API. Relative by default so MSW can intercept it on any origin. */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
  /**
   * Starts the Mock Service Worker in the browser. This project has no real backend,
   * so mocks are enabled by default in development *and* in the production demo build.
   */
  enableMocks: readBoolean(import.meta.env.VITE_ENABLE_MOCKS, true),
  /** Request timeout for the API client, in milliseconds. */
  apiTimeoutMs: 10_000,
  /**
   * Simulated server latency of the mock API in the browser:
   * a number of milliseconds, or `realistic` for MSW's random 100–400 ms.
   * The mock API never waits under Node (Vitest), whatever this is set to.
   */
  mockLatency: readLatency(import.meta.env.VITE_MOCK_LATENCY, DEFAULT_MOCK_LATENCY),
} as const;
