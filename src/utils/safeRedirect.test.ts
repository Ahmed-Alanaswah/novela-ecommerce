import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./safeRedirect";

describe("safeRedirectPath", () => {
  it.each(["/profile/orders", "/cart?x=1"])("keeps in-app path %s", (path) => {
    expect(safeRedirectPath(path)).toBe(path);
  });

  it.each(["//evil.example", "/\\evil.example", "https://evil.example", "javascript:alert(1)", 42, undefined])(
    "rejects unsafe target %s",
    (target) => {
      expect(safeRedirectPath(target)).toBe("/");
    }
  );
});
