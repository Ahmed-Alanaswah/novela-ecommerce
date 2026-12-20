/**
 * Returns `target` only when it is a same-origin, in-app path.
 * Guards post-login redirects against open-redirect payloads such as
 * `//evil.example`, `/\evil.example` or `https://evil.example`.
 */
export const safeRedirectPath = (target: unknown, fallback = "/") => {
  if (typeof target !== "string") return fallback;
  if (!target.startsWith("/")) return fallback;
  if (target.startsWith("//") || target.startsWith("/\\")) return fallback;
  if (/[\s\\]/.test(target)) return fallback;
  return target;
};
