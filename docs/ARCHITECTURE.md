# Architecture and decisions (Phase 2)

## Overview

```
index.html            inline script: theme + lang/dir before first paint
src/main.tsx          i18n init → start mock API (gated) → providers → router
src/app/              AppProviders (Redux + ThemeProvider)
src/routes/           route table (lazy pages, loaders that validate params, legacy redirects)
src/layoutes/         MainLayout (header, footer, focus, toasts), AccountLayout
src/pages/            one lazy chunk per page
src/components/ui/    design-system primitives (Tailwind + Radix)
src/components/…      layout, brand, catalog, cart, ecommerce, feedback
src/hooks/            data and UI hooks (useProducts, useCart, useLocale, useApiQuery, …)
src/store/            Redux Toolkit slices: auth (memory), cart (persisted), wishlist, orders, categories, products
src/api/              Axios client with the mock-API readiness gate, endpoints, error normalisation
src/mocks/            MSW handlers, in-memory DB, synthetic seed, demo persistence
src/i18n/             i18next set-up, en/ar resources, typed keys
src/theme/            theme preference, system listener, ThemeProvider
src/utils/            money (integer cents, Intl), catalog URL params
e2e/                  Playwright journeys and accessibility checks
.github/workflows/     CI (verification only, no deployment)
scripts/              catalog art generator
```

## Decisions

| Decision | Why | Alternatives considered |
|---|---|---|
| Keep React 18 | Brief requirement. React Router 8 and some newer libraries need React 19, so they were not adopted. | — |
| Tailwind CSS 4 + Radix primitives in the shadcn/ui pattern (copied, owned components) | One styling system with semantic tokens, logical properties for RTL, and accessible menus, dialogs and sheets without a component-library runtime theme. | Keep Bootstrap (two systems during migration, weak RTL), full shadcn/ui CLI (pulls in more than needed). |
| Bootstrap removed only after every page was migrated | The brief says never to keep two competing systems. | — |
| CSS-only motion (`tw-animate-css`) | No runtime JavaScript, easy to switch off under reduced motion. | A JavaScript animation library such as Motion (rejected: it adds runtime JavaScript for a few fades). |
| URL is the source of truth for catalog filters | Shareable, reload-safe, works with Back/Forward. `readCatalogFilters` validates every parameter and ignores bad ones. | Redux state (lost on reload, not shareable). |
| Page-local data with `useApiQuery` (abort, retry, stale-request guard); Redux only for cross-page state | Avoids global loading flags fighting each other; no new data library (TanStack Query was excluded by the brief). | — |
| Money in integer cents, formatted with `Intl.NumberFormat` (`narrowSymbol`, Latin digits for Arabic) | No floating-point drift; prices read naturally in both languages. | — |
| Mock API readiness gate (`setApiReadiness`) | Requests wait for the Service Worker. If it fails or does not start within 15 s, requests fail locally with `MOCK_API_UNAVAILABLE` and a notice is shown. **Nothing is sent to a real server by accident.** | Render after the worker starts (slower first paint, blank page on failure). |
| Session tokens in memory only | Simulated auth must not look like real persistence of credentials. A reload signs out. | — |
| Demo persistence only for the two demo accounts' orders and wishlists, in `novela:demo-data`, with a reset | Lets a reviewer place an order and see it after a reload, without ever storing data typed by a visitor. | Persist everything (would keep visitor-entered names and e-mails). |
| Localised data as `{ en, ar }` on each record | Synthetic catalog is small; avoids a second lookup layer. | Separate translation tables. |
| Error codes, not messages, in Redux (`TAppError`) | The UI translates `errors.<code>` in the current language. | — |
| Legacy URLs redirect (`/category/products/:prefix`, `/profile/orders`, `/about-us`) | Old links keep working. | — |
| Playwright: installed Microsoft Edge locally, Playwright's bundled Chromium (headless shell) in CI | Locally no browser download is needed. CI (`CI` set, or `PW_CHANNEL=bundled`) never depends on an installed browser. `PW_PREBUILT=1` serves the existing `dist/`, so CI builds once. (Phase 4: the full Chromium-for-Testing `chrome.exe` is blocked by Windows code-integrity policy on the verification machine; the headless shell runs.) | Bundled full Chromium (`channel: "chromium"`). |
| Route errors render inside the layout (Phase 4) | A pathless route with its own `errorElement` wraps all pages, and `path: "*"` throws a 404 there, so 400/404 pages keep the header, navigation and footer. The root `errorElement` remains for failures of the layout itself. | Standalone error page (previous behaviour: no navigation). |
| Mock API latency configurable, default 0 ms (Phase 4) | `VITE_MOCK_LATENCY` = milliseconds or `realistic` (MSW's random 100–400 ms). Measured: removing the artificial delay cut the median mock response from 249 ms to 10 ms and local LCP by ~0.2 s (see PHASE-4-REPORT.md). `realistic` stays available to show loading states; Vitest never waits. | Always `realistic` (Phase 2). |
| CI: one GitHub Actions job (`.github/workflows/ci.yml`) | Read-only token, no secrets, no deployment, cancels superseded runs, uploads traces only on failure. | Separate jobs per check (more runner minutes, repeated installs). |

## Data flow

1. A page hook (for example `useProducts(query)`) calls a typed endpoint in `src/api`.
2. The Axios client waits for the readiness gate, adds the bearer token if one is in memory,
   and normalises any failure to `TAppError`.
3. MSW answers in the browser from `src/mocks/db.ts`. In tests, the same handlers run in
   Node.
4. Components render localised text via `useLocale().pick()` and prices via `price()`.

## Configuration

| Variable | Default | Effect |
|---|---|---|
| `VITE_ENABLE_MOCKS` | `true` | Starts the mock API. With `false`, requests go to `VITE_API_BASE_URL`; there is no real backend for them, so only set this when one exists. |
| `VITE_API_BASE_URL` | `/api` | API base path. |
