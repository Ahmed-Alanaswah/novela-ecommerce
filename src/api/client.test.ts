import { describe, expect, it } from "vitest";
import { catalogApi, getApiStatus, setApiReadiness, toAppError } from "@api/index";
import { requestLog } from "@test/requestLog";

describe("mock API readiness gate", () => {
  it("holds requests until the mock API is ready", async () => {
    let ready!: () => void;
    setApiReadiness(new Promise<void>((resolve) => (ready = resolve)));
    expect(getApiStatus()).toBe("starting");
    const request = catalogApi.getCategories();
    await new Promise((r) => setTimeout(r, 50));
    expect(requestLog).toEqual([]);
    ready();
    await expect(request).resolves.toHaveLength(5);
    expect(getApiStatus()).toBe("ready");
  });

  it("fails locally, without sending anything, when the mock API cannot start", async () => {
    const failed = Promise.reject(new Error("blocked"));
    setApiReadiness(failed);
    await failed.catch(() => {});
    const error = await catalogApi.getCategories().catch((e: unknown) => e);
    expect(toAppError(error)).toMatchObject({ code: "MOCK_API_UNAVAILABLE" });
    expect(requestLog).toEqual([]);
    expect(getApiStatus()).toBe("unavailable");
  });
});
