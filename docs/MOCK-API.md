# Mock API (MSW)

The app has **no real backend**. All `/api/*` requests are answered by
[Mock Service Worker](https://mswjs.io/) handlers in `src/mocks/handlers.ts`. The same
handlers serve three environments:

| Environment | Entry point | Notes |
|---|---|---|
| `npm run dev` / `npm run preview` / demo build | `src/mocks/browser.ts` (`setupWorker`) | Started from `src/main.tsx`. The page renders at once, while API requests wait for the worker (see *Readiness gate*). Worker script: `public/mockServiceWorker.js`. |
| Vitest | `src/mocks/node.ts` (`setupServer`) | Started in `src/test/setup.ts`; unhandled requests fail the test. |

> ⚠️ **Simulation only — not security.** Validation, authentication, sessions, ownership
> checks and server-side pricing are *simulated* so the frontend is written against
> realistic contracts. The handlers run **inside the visitor's browser**: anyone can read
> or change them, the "database", or the tokens. They enforce nothing against a browser
> user. Never place secrets or real user data behind them, and do not describe this
> project as having production-grade authentication.

## Data

* `src/mocks/data/seed.ts` holds synthetic data only:
  * 5 categories and 24 products, in USD, with English and Arabic text;
  * each product has a `maxQuantity`, an availability (in stock, low stock or sold out),
    and featured/new flags;
  * two fictional users, two orders, and one wishlist entry per user.
* `src/mocks/data/demoAccounts.ts` defines the two demo accounts (Demo Shopper, Sample
  Customer). The login page signs in with either in one click.
* All e-mail addresses use the reserved `.test` TLD.
* `src/mocks/db.ts` — the in-memory store. User passwords are kept only as SHA-256
  digests (the demo password itself is public by design); registered accounts live in
  memory only.
* **Persistence is limited to the demo accounts.**
  * In the browser, orders and wishlists of the two demo accounts are saved in
    `localStorage` (`novela:demo-data`), so a placed demo order survives a reload.
  * Registered accounts, sessions and anything a visitor types are never saved: a reload
    signs everyone out and forgets registered users.
  * Corrupt saved data is ignored.
  * **Reset demo data** (footer and account page) calls `POST /demo/reset`, which
    restores the seed and clears the saved data.
* Tests call `resetMockDb()` after each test, so every test starts from the same state.
* Images are original placeholder SVGs in `public/images/catalog/` that were generated for
  this project. They contain no third-party assets and no hotlinks.

## Conventions

* Base path: `VITE_API_BASE_URL` (default `/api`). Handlers match any origin (`*/api/...`).
* JSON everywhere. Errors always look like this:

  ```json
  { "error": { "code": "QUANTITY_EXCEEDS_LIMIT", "message": "…", "details": { "items.0.quantity": "…" } } }
  ```

* Auth: `Authorization: Bearer <accessToken>` (opaque `mock_<uuid>` token, 30-minute TTL).
* Simulated latency: `VITE_MOCK_LATENCY` (default `0`). A number is a fixed delay in ms
  (0–5000); `realistic` uses MSW's `delay("real")`, a random 100–400 ms. Off the browser
  (Vitest) there is never a delay. Phase 2 always used `realistic`; Phase 4 measured that
  it added ~240 ms to every request and ~0.2 s to local LCP (see
  [PHASE-4-REPORT.md](PHASE-4-REPORT.md) §6), so the default is now 0.
* Any unexpected exception in a handler becomes `500 INTERNAL_ERROR`.
* Unknown `/api/*` routes return `404 NOT_FOUND`.
* The client (`src/api/client.ts`) rejects a non-JSON response — for example the SPA's
  `index.html` served when the worker is not running — as `INVALID_RESPONSE`.

## Endpoints

| Method & path | Auth | Success | Errors |
|---|---|---|---|
| `GET /categories` | – | `200 ICategory[]` | – |
| `GET /products?category=&q=&minPrice=&maxPrice=&sort=&featured=&isNew=&limit=` (all optional; `sort` is `featured`, `newest`, `price-asc` or `price-desc`; `limit` is 1–48) | – | `200 TProduct[]`. `q` matches English and Arabic names, ignoring case and diacritics. | `400 VALIDATION_ERROR` (for example `minPrice > maxPrice`), `404 CATEGORY_NOT_FOUND` |
| `GET /products?ids=1,2,3` | – | `200 TProduct[]` (unknown ids omitted) | `400 VALIDATION_ERROR` |
| `GET /products/:id` | – | `200 TProduct` | `404 PRODUCT_NOT_FOUND` |
| `GET /products/:id/related` | – | `200 TProduct[]` (same category, up to 4) | `404 PRODUCT_NOT_FOUND` |
| `POST /demo/reset` | – | `204`: seed restored, saved demo data cleared, all sessions ended | – |
| `POST /auth/login` `{email,password}` | – | `200 {accessToken, expiresAt, user}` | `400 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS` |
| `POST /auth/register` `{firstName,lastName,email,password}` | – | `201 {user}` | `400 VALIDATION_ERROR`, `409 EMAIL_TAKEN` |
| `POST /auth/email-availability` `{email}` | – | `200 {available}` | `400 VALIDATION_ERROR` |
| `POST /auth/logout` | optional | `204` (session deleted) | – |
| `GET /wishlist` | ✔ | `200 {productIds}` | `401` |
| `GET /wishlist/products` | ✔ | `200 TProduct[]` | `401` |
| `PUT /wishlist/:productId` | ✔ | `200 {productIds}` — **idempotent** | `401`, `404 PRODUCT_NOT_FOUND` |
| `DELETE /wishlist/:productId` | ✔ | `200 {productIds}` — **idempotent** | `401` |
| `GET /orders` | ✔ | `200 TOrder[]` — the caller's orders only | `401` |
| `GET /orders/:id` | ✔ | `200 TOrder` | `401`, `403 FORBIDDEN` (another user's order), `404 ORDER_NOT_FOUND` |
| `POST /orders` `{items:[{productId,quantity}]}` | ✔ | `201 TOrder` | `401`, `400 EMPTY_ORDER`, `400 VALIDATION_ERROR` (e.g. duplicate product), `400 PRODUCT_NOT_FOUND`, `400 INVALID_QUANTITY`, `400 QUANTITY_EXCEEDS_LIMIT` |

All `401` responses are `UNAUTHORIZED` (missing or unknown token) or `SESSION_EXPIRED`.
When an **authenticated** request receives either code, the API client calls the store's
`onUnauthorized` hook. The store then clears the session, and protected routes redirect to
`/login?message=session_expired`. A `401` from the login endpoint itself never logs anyone out.

### Order pricing

The client sends only product ids and quantities. The handler looks up each product
in the catalog, validates quantity (integer, `1..maxQuantity`, no duplicate lines), and
computes `unitPrice`, `lineTotal` and `subtotal` **in integer cents**. Any `price`,
`unitPrice` or `subtotal` sent by the client is ignored. Responses never include `userId`.

## Readiness gate

`src/main.tsx` hands the worker's start-up promise to `setApiReadiness()` in
`src/api/client.ts`:

* Every request waits for it.
* If the worker fails to start, or has not started within 15 s, requests fail locally with
  `MOCK_API_UNAVAILABLE` and an alert explains that the demo API could not start.
* **No request is sent to the network in that case** (checked by `src/api/client.test.ts`
  and by a Playwright test with Service Workers blocked).
* The alert has a **Reload page** button (Phase 4). The "unavailable" state lasts for the
  page's lifetime, so a reload is the only retry: it starts the worker again.
* The current state is mirrored on `<html data-api-status="pending|ready|unavailable">`.
  The Playwright fixture waits for `ready` instead of a fixed delay.

## Where it lives

```
src/api/        contracts.ts (types + error codes) · client.ts · endpoints.ts · errors.ts
src/mocks/      handlers.ts · db.ts · data/seed.ts · browser.ts · node.ts
public/         mockServiceWorker.js (generated by `npx msw init public`)
```

To change a rule, edit `handlers.ts` and add a case to `src/mocks/handlers.test.ts`.

## Guest cart and demo accounts

The cart lives in the browser (`localStorage`, key `novela:cart`), not in the mock
database. It is not tied to an account: signing in keeps the guest cart, and signing out
and into the other demo account shows the same cart. This is deliberate for a demo with no
real backend. When an order is placed, `POST /orders` re-prices every line from the
catalog (client prices are ignored) and rejects unknown or unavailable products and
quantities above the per-product limit, so a stale cart
cannot produce a wrong order.

## Known limitations

* Not real security (see the warning above). Tokens, passwords and the "database" are
  visible to anyone using browser devtools.
* Only the demo accounts' orders and wishlists survive a reload (see *Data*). Everything
  else is per page load and per tab.
* Service Workers need a secure context (`https://` or `localhost`). Some embedded or
  locked-down browsers block them. The Claude desktop browser pane is one example
  observed during Phase 1. In that case the app shows a banner explaining that the demo
  API could not start.
