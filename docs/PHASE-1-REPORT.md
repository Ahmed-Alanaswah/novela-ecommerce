# Phase 1 — Stability, security and correctness

Status: **complete locally and awaiting review**. Nothing has been committed or pushed.
Base: the Phase 0 baseline.

## Decisions

| Area | Decision |
|---|---|
| Framework | Kept React 18, TypeScript (strict), Redux Toolkit, Axios, React Hook Form and Zod. |
| Backend | JSON Server and json-server-auth replaced by **MSW**. The same handlers serve the browser and the tests. No real backend or database. See [MOCK-API.md](MOCK-API.md). |
| Server state | **RTK Query evaluated and deferred.** The thunks are now small and typed, and the bugs were in logic rather than in the data-fetching pattern. Migrating would touch every slice and page without fixing a defect. Revisit in Phase 2 if caching or invalidation needs grow. TanStack Query is not used. |
| Auth state | **In memory only.** It is not persisted, so a reload logs the user out. Legacy persisted keys are purged on start-up. Only the cart (product ids and quantities) is persisted, under `novela:cart`. |
| API layer | One Axios instance (`src/api/client.ts`) with typed endpoints and a single error normaliser. The store injects the token getter and the 401 handler, so the client does not import the store (no circular dependency). |
| Money | Calculated in integer cents and displayed as **USD** with `Intl.NumberFormat`. Order totals always come from the mock API, priced from the catalog. |
| Images | Original generated placeholder SVGs in `public/images/catalog/`, so there are no third-party assets. |
| Not done (approved for later) | Tailwind and shadcn/ui, the NOVELA brand and design, i18n and RTL, themes, Motion, product details, search and filter, accessibility pass, major dependency upgrades. |

## C1–C10 status

| # | Status | Fix | Evidence |
|---|---|---|---|
| C1 No authorization | ✅ Fixed (simulated) | Bearer token on every request. The mock API requires it for the wishlist and orders, scopes data to the caller, returns 403 for another user's order, never exposes users or passwords, and has no product-write endpoints. | `handlers.test.ts`: "simulated authorization" (401/403) |
| C2 Backend broken on Node 26 | ✅ Removed | `backend-ecommerce/` deleted; MSW needs no server process. | Dev and preview flows ran with no request to `:5005` |
| C3 Build failed | ✅ Fixed | Type errors fixed, aliases repaired (`@validations`), stricter types. | `npm run typecheck` and `npm run build` exit 0 ([build-after.txt](evidence/phase1/build-after.txt)) |
| C4 `Navigate()` and conditional hooks | ✅ Fixed | `<Navigate>` elements in `ProtectedRoute` and the new `GuestRoute`; no imperative redirects during render; return-to-page after login via a sanitised `state.from`. | `flows.test.tsx`: protected routes, login return, logout without 404, no hook errors, no `/orders` request while logged out |
| C5 Empty cart showed all products | ✅ Fixed | `actGetProductsByItems` returns `[]` without a request. | `cartSlice.test.ts`, `flows.test.tsx` (empty cart: no `/products` request) |
| C6 `max` quantity ignored | ✅ Fixed | Clamped in the reducers and in the persisted-cart reconcile step. The select offers only `1..max`. "Limit reached" disables the button. The API rejects quantities above the limit. | `cartSlice.test.ts`, `handlers.test.ts` (`QUANTITY_EXCEEDS_LIMIT`), `flows.test.tsx` |
| C7 Client-side prices trusted | ✅ Fixed (simulated) | The client sends `{productId, quantity}` only; the API prices from the catalog in cents and ignores client prices. | `handlers.test.ts`: "recalculates prices … ignores client-sent prices" |
| C8 `/src/assets` paths broke in production | ✅ Fixed | SVGs imported as modules; catalog images resolved against `BASE_URL`; router `basename` follows `BASE_URL`. | Preview build: all images load; a `--base=/novela/` build also loaded images, MSW, login and redirects |
| C9 Hotlinked third-party content | ⚠️ Partly fixed | All product and category images and texts replaced with synthetic ones. **The "ShopifyX" name is still in the header and footer.** The approved NOVELA rebrand is Phase 2. | No external hosts requested during browser verification |
| C10 Seed data not synthetic | ✅ Fixed | File removed; synthetic seed with `.test` addresses; a scan of the tree and the build found 0 hits. | `src/mocks/data/seed.ts` |

### Other defects fixed

* **401 and expired-session handling**: the session is cleared and the user is sent to `/login?message=session_expired`.
* Header no longer requests `/wishlist?userId=undefined` while logged out.
* **Wishlist duplicates**: idempotent `PUT`/`DELETE`, per-product pending guard, and the server list is the source of truth.
* Error normaliser always returns a readable string. A non-JSON response, such as the HTML fallback when MSW is not running, becomes `INVALID_RESPONSE` instead of crashing the grid.
* **Separate order states**: `list` and `placement`.
* Success screen shown after placing an order; the cart is cleared only on success.
* Error page separates 404 (unknown route), 400 (malformed category) and other errors; an unknown category shows "does not exist" instead of an empty grid.
* Unified USD currency; fixed the stray "0", the double image, the Login page title, the password validation message, `packdrop`, `sx` and the `console.log` calls.
* `safeRedirectPath()` blocks open redirects (`//host`, `/\host`, absolute URLs).
* MSW start-up failure shows a banner instead of a blank page.

## Verification

| Gate | Result |
|---|---|
| `npm ci` (clean) | ✅ exit 0 |
| `npm run typecheck` | ✅ exit 0 |
| `npm run lint` (max warnings 0) | ✅ exit 0 |
| `npm test` | ✅ **56 / 56 tests in 5 files** |
| `npm run build` | ✅ exit 0 (chunk-size warning only) |
| Dev server and production preview without the legacy backend | ✅ 10 / 10 browser flows on each |
| Personal-data scan (tree and build) | ✅ 0 hits |
| Remaining advisories documented | ✅ [DEPENDENCIES.md](DEPENDENCIES.md) |

The regression tests sanity-check themselves: removing the `maxQuantity` clamp from
`addToCart` made the limit test fail, and restoring it made it pass.

### Test coverage by requirement

| Requirement | Tests |
|---|---|
| Empty cart | `cartSlice.test.ts`, `flows.test.tsx` |
| Cart quantity limits | `cartSlice.test.ts` (clamps and reconcile), `flows.test.tsx` ("Limit reached", select options), `handlers.test.ts` |
| Price calculation | `money.test.ts`, `cartSlice.test.ts` (subtotal), `handlers.test.ts` (server pricing), `flows.test.tsx` (order total) |
| Protected routes | `flows.test.tsx` (redirect, guest route, return to page) |
| Login / logout | `flows.test.tsx`, `handlers.test.ts` (wrong password, logout invalidates the session) |
| Unauthorized requests | `handlers.test.ts` (401 on orders, wishlist and order placement) |
| Expired mock sessions | `handlers.test.ts` (`SESSION_EXPIRED`), `flows.test.tsx` (state cleared, notice shown) |
| Duplicate wishlist entries | `handlers.test.ts` (concurrent `PUT`), `flows.test.tsx` (rapid clicks) |
| Mock order validation | `handlers.test.ts` (6 invalid payloads) |
| Simulated order ownership | `handlers.test.ts` (own orders only, 403, no `userId` in responses) |
| API error normalization | `errors.test.ts`, `handlers.test.ts` (500, non-JSON) |

### Browser verification

Verification used headless Microsoft Edge driven over the DevTools protocol, at 1280×900
and 390×844, with third-party hosts blocked. Screenshots are in
[`evidence/phase1/`](evidence/phase1/); `dev-*` comes from the dev server and `preview-*`
from the production preview. The same 10 flows passed on both:

1. Service Worker starts and the categories load (all images).
2. Adding to cart until "Limit reached".
3. Cart shows `max` options and the correct USD subtotal.
4. Protected route redirects to login, with no orders request.
5. Demo login returns to `/profile/orders`.
6. An order is placed and listed (#2001).
7. Wishlist like appears on the wishlist page.
8. Logout from a protected page lands on `/login`, not 404.
9. 404 and 400 pages render.
10. Mobile product grid has no horizontal overflow.

Requests to the legacy backend: 0. External hosts: none.

Observed limitations:

* The Claude desktop browser pane refuses Service Worker registration even though the
  script is served correctly (HTTP 200, `text/javascript`). The app now shows a banner there.
* Once per run, Chromium logged "Failed to update a ServiceWorker … Not found" from a
  background update check that raced a navigation. The worker stayed active and every
  flow passed.

### Bundle size (Vite-reported, raw / gzip)

| | Baseline (Phase 0) | Phase 1 |
|---|---|---|
| All JS | 987 kB / 256 kB | 1348 kB / 374 kB |
| of which the MSW worker client (`browser-*.js`) | – | 314 kB / 104 kB |
| CSS | 237 kB / 33 kB | 237 kB / 33 kB |

The increase is mostly MSW, which the demo needs because there is no backend; it is
loaded before the first render. Code splitting and image optimisation are Phase 2 work.
Performance was not measured beyond bundle size.

## Remaining issues

1. *(An item about the earlier repository's administration is omitted from this public copy.)*
2. The "ShopifyX" name is still shown (C9 remainder); the NOVELA rebrand is approved for Phase 2.
3. 20 advisories remain, all fixable only by major upgrades; 3 of them reach the browser.
   See [DEPENDENCIES.md](DEPENDENCIES.md).
4. MSW adds about 104 kB gzip before the first render; the main chunk is still above 500 kB.
5. A reload logs the user out and resets mock orders (by design: in-memory auth and data).
6. The cart is a guest cart: it is not tied to a user and stays after logout.
7. Hero heading contrast is very low, and there is no mobile navigation menu (accessibility
   and design work is Phase 2).
8. React Router v7 future-flag warnings appear in the test output.
9. Test-environment shims in `src/test/setup.ts` and `vitest.config.ts` work around jsdom on
   Node 26: a `Request` signal fallback, and disabling Node's built-in `localStorage`.
