import { AxiosError, AxiosHeaders, CanceledError } from "axios";
import { describe, expect, it } from "vitest";
import { normalizeApiError } from "./errors";

const responseError = (status: number, data: unknown) =>
  new AxiosError("Request failed", "ERR_BAD_RESPONSE", undefined, undefined, {
    status,
    statusText: "",
    data,
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe("normalizeApiError", () => {
  it("uses the API error contract when present", () => {
    const error = responseError(400, {
      error: { code: "QUANTITY_EXCEEDS_LIMIT", message: "Too many.", details: { q: "max 2" } },
    });
    expect(normalizeApiError(error)).toEqual({
      status: 400,
      code: "QUANTITY_EXCEEDS_LIMIT",
      message: "Too many.",
      details: { q: "max 2" },
    });
  });

  it("never returns a raw object as the message (old handler leaked response bodies)", () => {
    const result = normalizeApiError(responseError(500, { unexpected: true }));
    expect(result).toMatchObject({ status: 500, code: "UNKNOWN" });
    expect(typeof result.message).toBe("string");
  });

  it("maps a plain-text body to a status-based message", () => {
    expect(normalizeApiError(responseError(404, "Not Found")).message).toMatch(/not found/i);
  });

  it("distinguishes network errors, timeouts and cancellations", () => {
    expect(normalizeApiError(new AxiosError("Network Error", "ERR_NETWORK")).code).toBe("NETWORK_ERROR");
    expect(normalizeApiError(new AxiosError("timeout", "ECONNABORTED")).code).toBe("TIMEOUT");
    expect(normalizeApiError(new CanceledError()).code).toBe("CANCELED");
  });

  it("reports non-JSON responses (e.g. index.html fallback) as INVALID_RESPONSE", () => {
    const error = new AxiosError("Unexpected non-JSON response", "ERR_INVALID_RESPONSE");
    expect(normalizeApiError(error)).toMatchObject({ code: "INVALID_RESPONSE" });
  });

  it("handles non-Axios errors", () => {
    expect(normalizeApiError(new Error("boom"))).toEqual({
      status: null,
      code: "UNKNOWN",
      message: "An unexpected error occurred.",
    });
  });
});
