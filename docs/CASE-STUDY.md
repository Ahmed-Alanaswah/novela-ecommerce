# Case study — NOVELA, a bilingual e-commerce front end

_A portfolio demo, not a production system. Every number below is reproducible from this
repository; the commands and raw results are in [PHASE-2-REPORT.md](PHASE-2-REPORT.md) and
[PHASE-4-REPORT.md](PHASE-4-REPORT.md)._

## 1. Overview

NOVELA is a React 18 + TypeScript store front in English and Arabic (right-to-left), with
light and dark themes. It covers catalog search, filters and sort kept in the URL, product
pages, a cart with per-product limits, a demo checkout, a wishlist, and account and order
pages. There is no backend: a typed mock API runs in the browser on Mock Service Worker,
with synthetic data and original illustrations.

## 2. Original problems

The starting point (audited in [PHASE-0-BASELINE.md](PHASE-0-BASELINE.md)) was a learning
project with a JSON-server backend:

* **Correctness:** the production build failed on TypeScript errors. An empty cart showed
  every product, and quantity limits were not enforced anywhere.
* **Trust boundary:** prices were computed by the client and accepted as sent. The API had
  no authorization; anyone could list every user record.
* **Content:** images and text hotlinked from a real retailer, mixed currencies, and broken
  image paths in production.
* **Accessibility and layout:** horizontal overflow on mobile (778 px of content at 375 px).
* **Data:** the seed data was not synthetic. It was replaced by a synthetic seed with
  reserved `.test` addresses.

## 3. Technical decisions

| Decision | Why |
|---|---|
| Replace the JSON-server backend with MSW in the browser | A deployable static demo with realistic HTTP semantics (status codes, auth headers, validation errors) and no server to run or secure. |
| Typed API contracts (`src/api/contracts.ts`) + Zod at the edges | One source of truth for request and response shapes; forms and handlers validate the same rules. |
| The mock server prices every order from the catalog | Demonstrates the right trust boundary: client prices are display-only. |
| Readiness gate before any request | If the worker cannot start, nothing reaches the network; the user sees why, and can reload. |
| Only the cart is persisted; the token lives in memory | No credential in `localStorage`. |
| Tailwind 4 tokens + Radix primitives, not a component kit | A small, owned design system with accessible behaviour (focus management, dialogs, menus). |
| Lazy routes with loaders | Smaller initial bundle; data errors handled by route error boundaries inside the layout. |

## 4. Architecture

```
Browser
 ├─ React Router 7 (lazy routes, loaders, error boundaries inside the layout)
 ├─ Redux Toolkit (cart, persisted) · auth in memory
 ├─ Axios client ── readiness gate ── normalised ApiError
 └─ MSW service worker
      └─ handlers (auth, ownership, pricing, limits) ── in-memory DB ── synthetic seed
```

Details: [ARCHITECTURE.md](ARCHITECTURE.md), [MOCK-API.md](MOCK-API.md).

## 5. UI/UX modernization

* A new provisional brand (NOVELA) and an editorial design system: tokens, type scale,
  light and dark themes ([DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)).
* 32 original SVG illustrations replaced the hotlinked photos ([ASSETS.md](ASSETS.md)).
* Full Arabic RTL with logical CSS properties. Prices are isolated left-to-right
  (`US$ 89.00`) so they read correctly inside Arabic sentences ([I18N.md](I18N.md)).
* Loading skeletons, empty and error states with retry, toasts with undo, and 400/404 pages
  that keep the site navigation.
* Before/after screenshots: `docs/evidence/phase2/` and `docs/evidence/phase4/`.

## 6. Correctness and security (of a demo)

* The verified baseline defects C1 and C3–C8 are fixed and covered by tests (C2, the
  legacy backend, was removed).
* The mock API enforces authentication, ownership of orders and wishlists, per-product
  limits and server-side pricing. **This is simulated:** everything runs in the user's
  browser, so it shows correct client behaviour, not real security.
* `npm audit` and `npm audit --omit=dev`: 0 vulnerabilities.
* Before publication, every file in this repository and the production build was
  scanned for personal data, password hashes and secrets: 0 findings. The repository
  starts from a clean snapshot of the finished project.

## 7. Testing and accessibility

* **Vitest + React Testing Library + MSW (Node):** 125 tests in 15 files covering
  handlers, the API client, cart rules, routing, i18n and Arabic price rendering. They
  exit 0 with no unhandled errors on three consecutive runs.
* **Playwright:** 52 tests (51 run, 1 skipped by design: keyboard navigation on the touch
  project). They cover journeys, persistence, and the "service workers blocked" path.
  They run on Playwright's bundled Chromium (CI) and on Microsoft Edge (local).
* **axe-core** (WCAG 2.0/2.1/2.2 A/AA + best practice): 9 pages × EN-light/AR-dark ×
  desktop/mobile, plus signed-in pages, all with 0 findings. Also checked: no horizontal
  overflow, a skip link, keyboard menus and dialogs, and reduced motion.
* **CI:** one GitHub Actions job ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml))
  runs all of the above. It was validated locally and **has not yet run on GitHub**.
* **Not done:** manual screen-reader testing.

## 8. Measured performance (lab only)

| Measurement | Before | After |
|---|---|---|
| Initial JS (entry chunk), raw / gzip | 885.9 / 222.0 KiB (baseline) | ≈ 628 / 208 KiB (Phase 2) |
| CSS, raw | 231.9 KiB | 59.8 KiB |
| Mock API median response (artificial delay removed by default) | 249 ms | 10 ms |
| Local LCP, men listing (unthrottled, median of 11) | 496 ms | 284 ms |

These are lab measurements on one machine, not field Core Web Vitals. With throttling,
the remaining LCP cost is the web fonts and the product artwork. The method and raw
numbers are in the Phase 2 and Phase 4 reports.

## 9. Trade-offs and limitations

* **No real backend, no real security.** Tokens, passwords and the "database" are visible
  in devtools. Sign-in does not survive a reload.
* **The cart belongs to the browser, not the account:** the guest cart is kept on sign-in
  and shared between demo accounts. Orders are still re-priced and limit-checked.
* **Service workers are required.** Some locked-down browsers block them; the app says so
  and offers a reload.
* **The main chunk is over 500 kB raw** (≈ 208 KiB gzip), mostly React Router, React DOM
  and Axios.
* **Brand and illustrations are provisional;** product photography is an open item.

## 10. CV bullets

* Rebuilt a React 18 + TypeScript e-commerce front end into a bilingual (English/Arabic RTL)
  store with a typed, in-browser mock API (MSW + Zod) that enforces auth, ownership,
  per-item limits and server-side pricing, fixing 7 verified correctness and trust-boundary
  defects from the original code.
* Added automated quality gates — 125 Vitest/RTL tests, 52 Playwright journeys with axe-core
  WCAG 2.2 AA scans (0 violations across EN/AR, light/dark, desktop/mobile) — and a
  read-only GitHub Actions workflow running typecheck, lint, tests, audit, build and e2e.
* Cut the initial JavaScript by 29% (886 → 628 KiB) and CSS by 74%, and fixed right-to-left
  currency rendering with bidi isolation and regression tests.

## 11. LinkedIn description

NOVELA is a portfolio rebuild of an e-commerce front end in React 18 and TypeScript. It is
bilingual (English and Arabic RTL) and has light and dark themes. A typed mock API (Mock
Service Worker) in the browser simulates authentication, order ownership and server-side
pricing. Quality is checked by Vitest, Playwright and axe-core accessibility scans, in a
GitHub Actions workflow. It is a demo with simulated security, not a production store.
