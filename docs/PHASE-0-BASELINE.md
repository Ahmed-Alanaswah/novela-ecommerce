# Phase 0 baseline (audit, read-only)

| Item | Value |
|---|---|
| Snapshot | The original learning project, before any change (earlier history not included in this repository) |
| Toolchain | Node v26.13.1, npm 11.20.0, Windows 11 |
| Evidence | [`docs/evidence/phase0/`](evidence/phase0/) |

## Build and quality

* `tsc -b` **failed** (exit 1) with 3 errors: `CartItem.tsx` type error, and unused `React` imports in `Home.tsx` and `AboutUs.tsx`.
  `npm run build` therefore failed. See [`build-baseline.txt`](evidence/phase0/build-baseline.txt).
* Vite-only build, used for the size baseline:
  * Main JS chunk: 866.43 kB (215.89 kB gzip).
  * All JS: about 987 kB (256 kB gzip).
  * CSS: 233.64 kB (31.35 kB gzip).
* No tests existed.
* `npm audit`: frontend 35 (3 critical, 15 high, 16 moderate, 1 low); `backend-ecommerce` 17
  (1 critical, 8 high). See [`npm-audit-baseline.txt`](evidence/phase0/npm-audit-baseline.txt).
* The legacy backend (`json-server-auth`) crashed on start-up under Node 26: `SlowBuffer` was removed from Node.

## Screenshots

Captured logged out, with third-party image hosts blocked, so no personal data appears:
`home-desktop.png`, `categories-desktop.png`, `products-men-desktop.png`, `login-desktop.png`,
`products-men-mobile.png`.

## Verified critical findings

| # | Finding |
|---|---|
| C1 | No API authorization: the client never sent a token; unauthenticated calls could list users (with password hashes), create orders at any price, delete other users' wishlist rows and change product prices. |
| C2 | Legacy backend did not start on Node 26. |
| C3 | Production build failed (TypeScript errors). |
| C4 | `Navigate()` called as a function made hooks conditional. Logging out from `/profile/orders` showed the 404 page, and `GET /orders?userId=undefined` was sent while logged out. |
| C5 | An empty cart fetched and showed **all** products: `fulfillWithValue([])` was missing a `return`. |
| C6 | `max` quantity not enforced in the UI, state or API: quantity 6 of a max-4 item was ordered, and the select showed "1". |
| C7 | Prices and totals computed on the client and accepted as-is: a tampered order was stored. |
| C8 | `/src/assets/...` image paths broke in production (4 broken images in preview). |
| C9 | Hotlinked images and content from a real retailer (copyright and trademark risk; images broken), plus the "ShopifyX" name. |
| C10 | The tracked seed file held realistic-looking user records instead of synthetic data; `--watch` dirtied the working tree. |

Other notable findings:

* The JWT was persisted in `localStorage` (1-hour expiry) with no 401 handling.
* The error handler could return an object as the message.
* Check-then-act wishlist logic produced duplicate rows (3 for one user and product).
* Mixed currencies (EGP and JD).
* `quantity &&` rendered a stray "0".
* The product image was rendered twice per card.
* The `@validations` alias was broken; `console.log` calls were left in the code.
* Wrong page and validation texts.
* Mobile overflow: `scrollWidth` 778 px at 375 px.
