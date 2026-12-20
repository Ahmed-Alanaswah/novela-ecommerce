# NOVELA — bilingual e-commerce portfolio demo

[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)

A front-end store demo in English and Arabic (right-to-left). Built with React 18,
TypeScript, Redux Toolkit, React Router 7, React Hook Form + Zod, Axios, Tailwind CSS 4,
Radix primitives and i18next.

Features:
* Catalog search, filters and sort, kept in the URL.
* Product details and related products.
* A cart with per-product limits, and a demo checkout.
* Wishlist, account, orders and order details.
* Light, dark and system themes.

> **Portfolio demo.** NOVELA is a provisional brand, not a real store or a verified
> trademark.
>
> **There is no real backend.** All API calls are answered in the browser by
> [Mock Service Worker](https://mswjs.io/) using synthetic data. Authentication, ownership
> checks and server-side pricing are **simulated** to show realistic client behaviour, and
> they provide no real security. Do not enter real personal data or passwords.

## Screenshots

| English, light | Arabic (RTL), dark |
|---|---|
| ![Home page in English, light theme](docs/evidence/phase2/after-home-en-light.png) | ![Home page in Arabic, dark theme](docs/evidence/phase2/after-home-ar-dark.png) |
| ![Product page in English](docs/evidence/phase2/after-product-en-light.png) | ![Product page in Arabic](docs/evidence/phase2/after-product-ar-dark.png) |
| ![Cart in English](docs/evidence/phase4/after-cart-en-light-desktop.png) | ![Order details in Arabic on mobile](docs/evidence/phase4/after-order-details-ar-dark-mobile.png) |

Before/after comparisons: [`docs/evidence/phase2/`](docs/evidence/phase2/) and
[`docs/evidence/phase4/`](docs/evidence/phase4/).

## Architecture at a glance

```
Browser
 ├─ React Router 7 (lazy routes, loaders, error boundaries inside the layout)
 ├─ Redux Toolkit (cart, persisted) · auth token in memory
 ├─ Axios client ── readiness gate ── normalised ApiError
 └─ MSW service worker
      └─ handlers (auth, ownership, pricing, limits) ── in-memory DB ── synthetic seed
```

Decisions and trade-offs: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Mock API
contracts: [docs/MOCK-API.md](docs/MOCK-API.md).

## Quality evidence

| Area | Result | Details |
|---|---|---|
| Unit and integration tests | 125 Vitest + React Testing Library tests, 15 files | `npm test` |
| End-to-end | 52 Playwright tests (51 run, 1 skipped by design: keyboard on the touch project) | `npm run test:e2e` |
| Accessibility | axe-core, WCAG 2.0/2.1/2.2 A/AA + best practice: 0 findings on 9 pages × EN-light/AR-dark × desktop/mobile, plus signed-in pages; keyboard, focus and reduced-motion checks | [Phase 2 report §5](docs/PHASE-2-REPORT.md) |
| Performance (lab, one machine) | Initial JS 886 → 628 KiB raw (−29%), CSS −74%; removing the artificial mock delay cut local LCP from 496 to 284 ms | [Phase 2 §7](docs/PHASE-2-REPORT.md), [Phase 4 §6](docs/PHASE-4-REPORT.md) |
| Dependencies | `npm audit` and `npm audit --omit=dev`: 0 vulnerabilities | [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md) |

Lab numbers, not field Core Web Vitals. Not done: a manual screen-reader pass.
The full story, with evidence-backed CV bullets, is in the
[case study](docs/CASE-STUDY.md).

## Requirements

* Node.js **22.12+** (verified on Node 26) and npm.
* A browser with Service Workers enabled. If the worker cannot start, the app says so and
  sends no requests.

## Run

```bash
npm ci
npm run dev        # http://localhost:5173
```

On the login page, pick a **demo account** to sign in with one click, or register a
throw-away account.
* Sign-in lives in memory, so a reload signs you out.
* The two demo accounts' orders and wishlists are kept across reloads.
* **Reset demo data** (footer or account page) restores everything.
* The cart is kept in `localStorage` and belongs to the **browser, not to an account**:
  items added while signed out stay in the cart after signing in, and the same cart is
  shown to whichever demo account signs in next in that browser. Prices and stock are
  re-checked by the mock API when an order is placed (see docs/MOCK-API.md).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with the mock API |
| `npm run typecheck` | TypeScript project check (`tsc -b`) |
| `npm run lint` | ESLint, zero warnings allowed |
| `npm test` / `npm run test:watch` | Vitest + React Testing Library + MSW |
| `npm run test:e2e` | Playwright journeys and axe accessibility checks against the production build. Locally it uses the installed Microsoft Edge; in CI (`CI` set) Playwright's bundled Chromium. `PW_CHANNEL=bundled` forces the bundled browser after `npx playwright install --only-shell chromium`. |
| `npm run test:e2e:dev` | The same specs against the dev server |
| `npm run build` | Type-check and production build to `dist/` |
| `npm run preview` | Serve the production build locally (the mock API is included) |
| `npm run art:generate` | Regenerate the original catalog illustrations |

To host under a sub-path, build with `npx vite build --base=/your-path/`. The router and
asset URLs follow the base.

## Configuration

See [`.env.example`](.env.example):
* `VITE_API_BASE_URL` (default `/api`).
* `VITE_ENABLE_MOCKS` (default `true`). With mocks off, requests go to
  `VITE_API_BASE_URL`, and no real API exists for them.
* `VITE_MOCK_LATENCY` (default `0`): artificial mock-API delay in milliseconds, or
  `realistic` (a random 100–400 ms) to see the loading skeletons.

## Continuous integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pushes to `main`, pull
requests and manual dispatch: `npm ci`, dependency audit, typecheck, lint, Vitest, one
production build, then Playwright on bundled Chromium against that build. It uses a
read-only token, no secrets, and deploys nothing. Traces are uploaded only when a step
fails. The badge at the top shows the latest run.

## Project layout

```
src/api/          typed Axios client, readiness gate, endpoints, error normalisation
src/mocks/        MSW handlers, in-memory mock DB, synthetic seed, demo persistence
src/components/   ui (design system), layout, catalog, cart, ecommerce, feedback, brand
src/pages/        one lazy-loaded page per route
src/i18n/         English and Arabic resources
src/theme/        light / dark / system
src/store/        Redux Toolkit slices
src/test/         Vitest set-up, helpers, flow tests
e2e/              Playwright end-to-end and accessibility tests
.github/          CI workflow (verification only)
docs/             decisions, design system, i18n, assets, mock API, security, reports
```

## Documentation

* [Case study](docs/CASE-STUDY.md): problems, decisions, evidence and limitations
* [Phase 4 report](docs/PHASE-4-REPORT.md): final remediation and local acceptance
* [Phase 2 report](docs/PHASE-2-REPORT.md): what changed, test and performance results,
  limitations
* [Architecture and decisions](docs/ARCHITECTURE.md)
* [Design system](docs/DESIGN-SYSTEM.md) · [Internationalisation](docs/I18N.md) ·
  [Asset provenance](docs/ASSETS.md)
* [Mock API contracts and limitations](docs/MOCK-API.md)
* [Dependencies](docs/DEPENDENCIES.md)
* [Phase 1 report](docs/PHASE-1-REPORT.md)

_This repository is a clean snapshot of the finished project; earlier development history
is not included._
