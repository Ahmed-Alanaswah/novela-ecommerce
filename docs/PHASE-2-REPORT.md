# Phase 2 report: modernisation, design system and user experience

_Date: 2026-12-19. Written during development; commit references to the earlier development history are omitted from this public copy._

> NOVELA is a provisional portfolio brand, not a verified commercial trademark. The app is
> a demo: there is no real backend, no real accounts and no payments.

## 1. Summary

| Area | Result |
|---|---|
| Dependencies | Vite 7, Vitest 4, React Router 7, Zod 4, ESLint 10 (flat config). `npm audit`: **0** vulnerabilities (Phase 1 end: 20, Phase 0: 35). React 18 kept. |
| Design system | Tailwind CSS 4 tokens + selected Radix primitives (shadcn/ui pattern). Bootstrap, react-bootstrap, Lottie and react-content-loader removed. |
| Brand | NOVELA wordmark, favicon, warm-neutral palette with a deep-emerald accent, Fraunces / Manrope / IBM Plex Sans Arabic / Noto Naskh Arabic. |
| Features | Home, catalog search/filter/sort in the URL, product details with related products, cart, demo checkout, account, orders, order details, wishlist, about, 404/400. |
| i18n | English and Arabic, complete and type-checked; `lang`/`dir` switch; locale-aware currency and dates; persisted choice. |
| Themes | Light, dark and system; persisted; applied before first paint. |
| Accessibility | axe (WCAG 2.2 A/AA + best practices): **0 findings of any impact** on 9 pages × EN-light/AR-dark × desktop/mobile, plus the signed-in orders page. |
| Tests | Vitest **112/112** (Phase 1: 56). Playwright **51 passed + 1 skip by design** on both the production preview and the dev server. |
| Performance | Initial JS −29% raw (886 → 628 KiB) and −6% gzip; CSS −76% raw. Lab timings in §7. |

## 2. Changes by sub-phase

### 2A — Phase 1 preserved, dependency upgrades
* Phase 1 diff reviewed, sensitive-value scan re-run (0 hits), Phase 1 checkpoint committed.
* Upgrades, each validated before the next one: see [DEPENDENCIES.md](DEPENDENCIES.md).
* Lint is now `eslint . --max-warnings 0` on a flat config; `.eslintrc.cjs` was removed.

### 2B — Tokens, Tailwind/Radix, layout and navigation
* `src/styles/globals.css`: semantic tokens for light and dark, fluid type scale, radii,
  shadow, easing, focus ring. See [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).
* `src/components/ui`: button, input/select, label, field, badge, skeleton, dialog,
  sheet, dropdown menu, toasts (sonner), password input.
* Layout: skip link, demo banner, API status notice, sticky header (search, nav, language,
  theme, wishlist and cart counters, account menu), mobile drawer, footer, focus
  management on route change.

### 2C — Pages, product details, search/filter/sort
* Catalog filters live in the URL: `/shop/:category?q=&min=&max=&sort=&new=1`.
* Mock API extended: product query (search, price range, sort, featured, new),
  related products, availability, `POST /demo/reset`.
* Synthetic catalog expanded from 16 to 24 products, with original artwork.

### 2D — i18n/RTL, themes, motion, accessibility
* See [I18N.md](I18N.md) and [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).
* Motion is CSS-only (tw-animate-css), so it adds no runtime JavaScript, and it is
  disabled under `prefers-reduced-motion`.

### 2E — Testing, performance, browser verification, docs
* Playwright suite (`e2e/`), new Vitest suites, before/after measurements, screenshots,
  documentation.
* Defects found and fixed during verification:
  * `Button`, `Input`, `NativeSelect` and `PasswordInput` did not forward refs. On React 18
    this left React Hook Form fields always `undefined`.
  * `DialogOverlay` did not forward refs, so Radix Presence could not attach to it (React
    warning, dev only).
  * `RouteFocus` moved focus to `<main>` on first load in development, because StrictMode
    runs effects twice. Keyboard users lost the skip link.
  * `RouteFocus` also read the page title one animation frame after navigation, which can
    come before a lazy-loaded page sets its title. It now announces when the title
    changes, with a 1-second fallback.
  * The language button's and the account button's visible text was not part of their
    accessible names (WCAG 2.5.3).
  * The demo banner sat outside any landmark, and the filter headings skipped a level.
  * If the Service Worker neither started nor failed, the API gate waited forever. It now
    times out after 15 s and reports "unavailable".
* A Vitest guard (`src/test/setup.ts`) now fails any test during which React reports a
  ref, key or render-phase-update defect.

## 3. Dependency security

| | Phase 0 | Phase 1 end | Phase 2 |
|---|---|---|---|
| `npm audit` (all) | 35 (3 critical, 15 high) + 17 in the removed backend | 20 (3 critical, 2 high, 15 moderate) | **0** |
| `npm audit --omit=dev` | — | 3 (2 high, 1 moderate) | **0** |

Details and rejected upgrade paths: [DEPENDENCIES.md](DEPENDENCIES.md).

## 4. Screenshots

All in [`evidence/phase2/`](evidence/phase2/), captured with headless Microsoft Edge against
production builds (`vite preview`). Synthetic data only.

| Before (Phase 1) | After |
|---|---|
| `before-home-desktop.png` | `after-home-en-light.png` (full page), `after-home-ar-dark.png`, `after-home-en-mobile.png` |
| `before-listing-desktop.png`, `before-listing-mobile.png` | `after-shop-en-light.png`, `after-search-ar-dark.png`, `after-shop-en-mobile.png`, `after-shop-ar-dark-mobile.png`, `after-filters-ar-dark-mobile.png` |
| — | `after-product-en-light.png`, `after-product-ar-dark.png` |
| `before-cart-desktop.png` | `after-cart-en-light.png`, `after-cart-ar-light.png` |
| `before-login-desktop.png` | `after-login-en-light.png`, `after-orders-en-light.png`, `after-order-details-en-light.png`, `after-menu-en-mobile.png` |

## 5. Accessibility results

Automated (Playwright + axe-core 4.14 via `@axe-core/playwright`, tags `wcag2a`, `wcag2aa`,
`wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`). The test fails on **any** finding:

* Home, shop (filtered), product, categories, cart, login, register, about, 404:
  EN-light and AR-dark, at 1280 px (Desktop Edge) and Pixel 7 sizes. 36 runs, 0 findings.
* A one-off tally also covered EN-dark and AR-light. Its only finding (`region`, from the
  demo banner) is now fixed.
* Signed-in orders page: 0 findings.
* No horizontal overflow on any of those pages (`scrollWidth ≤ innerWidth`).

Behavioural checks (Playwright, desktop):
* The first Tab focuses the visible skip link, and Enter moves to `#main`.
* Menus open from the keyboard, Escape closes them and focus returns to the trigger.
* The reset dialog traps focus, and Escape closes it, returning focus.
* `prefers-reduced-motion: reduce` sets animation durations to ~0.
* Route changes move focus to `<main>` and announce the new page title (`aria-live`);
  the first load leaves focus alone. Covered by Vitest.

Token contrast (WCAG 2.x formula):
* Light: text pairs 5.3–16.5:1; input borders 3.5:1 or more.
* Dark: text pairs 6.4–16.1:1; input borders 4.1:1 or more.

Not done: manual screen-reader testing (NVDA/VoiceOver), and keyboard e2e on the mobile
project (skipped by design; touch).

## 6. Test results

| Suite | Result |
|---|---|
| `npm run typecheck` (app, configs and Playwright specs) | ✅ |
| `npm run lint` (0 warnings allowed) | ✅ |
| `npm test` (Vitest 4, jsdom) | ⚠️ **112 passed**, 12 files — *but the command exited with code 1* (one unhandled error, found in Phase 3; see the erratum below) |
| `npm run test:e2e` (production build, `vite preview`, Edge) | ✅ **51 passed**, 1 skipped (keyboard test on the mobile project) |
| `npm run test:e2e:dev` (Vite dev server, started from an empty dependency cache) | ✅ **51 passed**, 1 skipped |
| `npm run build` | ✅ (one warning: the main chunk is over 500 kB, see §8) |
| `npm ci` from scratch, `npm audit` | ✅, 0 vulnerabilities |

**Phase 1 regression tests:**
* The five Phase 1 files now hold 62 tests: the original 56 plus 6 new ones.
* Assertions were updated only where the UI text or a URL changed on purpose (for example
  `/profile/orders` → `/account/orders`). The behaviour checked is the same.
* One handler assertion ("no params → 400") was replaced by five invalid-parameter cases,
  because a GET with no parameters is now a valid catalog query.

**New Vitest suites:**

| File | Tests |
|---|---|
| `catalog.test.tsx` (search, filters, sort, URL, empty states) | 10 |
| `demo.test.tsx` (cart counts, undo, limits, wishlist, order ownership, demo persistence and reset) | 11 |
| `i18n.test.ts` (key parity, plural forms, interpolation, direction, persistence) | 8 |
| `catalogParams.test.ts` | 7 |
| `preferences.test.tsx` (theme, language/RTL, mobile nav, skip link, route focus) | 7 |
| `product.test.tsx` (details, quantity, related, not-found) | 5 |
| `client.test.ts` (mock-API readiness gate) | 2 |

**Playwright (`e2e/`):**
* Runs with 3 workers (2 against the dev server). On the verification machine, six or more
  Edge instances at once stalled Service Worker start-up. The same suite had passed with
  six workers earlier the same day, when the machine was less busy.
* Dev-server runs first load each main route once (`e2e/warm-dev-server.ts`), and
  `server.warmup` pre-transforms the lazy pages. Otherwise, after a fresh install, Vite
  re-optimises dependencies and reloads pages while the tests are running.
* Full purchase journey.
* URL filters across a reload.
* Demo order persistence and reset.
* Language and theme applied before the app bundle runs.
* Blocked Service Worker → notice shown, and zero `/api/*` requests leave the browser.
* Accessibility checks, keyboard checks and reduced motion.

## 7. Performance comparison

**Method:** both builds were made with the same toolchain on the same machine:
* Baseline: a `git archive` of the Phase 1 checkpoint, built in a scratch folder.
* Phase 2: the working tree.
* Sizes: every file in `dist/`, gzip level 9. KiB = 1024 bytes.

### Static build

| Metric | Baseline (Phase 1) | Phase 2 | Change |
|---|---|---|---|
| Initial JS (entry chunk), raw | 885.9 KiB | 627.8 KiB | −29% |
| Initial JS, gzip | 222.0 KiB | 208.0 KiB | −6% |
| All JS, raw / gzip | 1317.5 / 364.2 KiB (22 files) | 1123.9 / 375.0 KiB (27 files) | −15% / +3% |
| CSS, raw / gzip | 231.9 / 32.0 KiB (4 files) | 59.8 / 14.4 KiB (1 file) | −74% / −55% |
| MSW chunk (lazy), raw / gzip | 308.5 / 101.4 KiB | 313.6 / 103.2 KiB | ≈ |
| Catalog images | 21 SVGs, 15.5 KiB | 32 SVGs, 78.0 KiB (largest 6.3 KiB) | richer art |
| Web fonts in `dist/` | none (system fonts) | 16 woff2 (425 KiB) + 3 woff (135 KiB) subsets | new |

Only the font subsets a page actually uses are downloaded (`unicode-range`). Route pages
are separate chunks of 0.6–8.6 KiB raw. Zod and the form schemas (≈ 40 KiB gzip) load only
with the forms and the mock API.

### Lab load timings

**Setup:**
* Headless Edge via CDP, a fresh profile on every run, cache disabled.
* 150 ms latency, 1.6 Mbps down / 750 kbps up, 4× CPU slowdown.
* Median of 5 cold loads; two independent rounds.
* "Content ready" = the first product name is in the DOM, so it includes starting the mock
  API Service Worker.

| Page | Build | FCP | LCP | Content ready | Transfer | Requests |
|---|---|---|---|---|---|---|
| Men listing | Baseline | 2828 / 3068 ms | 3336 / 3688 ms | 4083 / 4622 ms | 370.7 KiB | 18 |
| Men listing | Phase 2 | 2056 / 2364 ms | 4228 / 4532 ms | 3924 / 4339 ms | 422.4 KiB | 21 |
| Home | Phase 2 | 2148 / 2024 ms | 3092 / 2760 ms | 4726 / 4295 ms | 425.5 KiB | 30 |

**Reading:**
* First paint is about 0.7 s earlier in both rounds.
* Time to product content is about the same (−0.2 to −0.3 s, within run-to-run noise).
* LCP on the listing is about 0.9 s later: the LCP element is now the product artwork,
  which renders after the data arrives. Before, it was a text hero.
* About 52 KiB more is transferred, from the web fonts.
* These are **synthetic lab numbers on one machine, not field Core Web Vitals.** No CWV
  improvement is claimed.

### Investigated

* **Lottie:** removed (with `lottie-web`, which used `eval`).
* **Route splitting:** done, every page is lazy.
* **MSW start-up:** the MSW code stays out of the entry chunk. Requests wait for the
  worker, and a failed or timed-out start shows a notice and sends nothing.
* **Preloading the MSW chunk:** tried with `<link rel="modulepreload">` and measured
  slower (FCP 2848 ms, content 4574 ms), so it was reverted.
* **Re-renders:** reduced by design (memoised cards with per-card selectors, a stable
  query key), but not profiled.
* **Redundant requests:** categories are de-duplicated by a thunk condition, and wishlist
  ids are fetched once per sign-in.

## 8. Remaining limitations

1. *(An item about the earlier repository's administration is omitted from this public copy.)*
2. **No photography.** No suitable licensed product photographs were available, so the
   catalog uses original generated illustrations, labelled as such. See [ASSETS.md](ASSETS.md).
3. **Main chunk over 500 KiB raw** (208 KiB gzip), which triggers Vite's warning:
   * Largest contributors: React Router (≈ 231 kB unminified), Axios, React DOM,
     tailwind-merge, i18next.
   * Splitting the vendor code into chunks would improve caching but not first-load bytes.
     Left for a later phase.
4. **MSW console error.** MSW 2.15 calls `registration.update()` without handling a
   failure, so an occasional "Failed to update a ServiceWorker … Not found" appears in the
   console. Requests are unaffected.
5. **Simulated authentication.**
   * Tokens are memory-only, so a reload signs the user out (by design).
   * Only the two demo accounts' orders and wishlists persist in `localStorage`;
     registered accounts never do.
6. **Browsers without Service Workers** cannot run the demo (for example the Claude
   desktop browser pane, or private modes that block them). They get the "demo API could
   not start" notice.
7. **Node ≥ 22.12 is now required** (i18next 27 and react-i18next 18).
8. **npm 11 install scripts.** The `esbuild` and `msw` install scripts are not run.
   Neither is needed: see DEPENDENCIES.md.
9. **Brand.** NOVELA is not trademark-checked.
10. *(An item about the earlier repository's administration is omitted from this public copy.)*
11. **e2e parallelism is capped** (3 workers, 2 on the dev server) because of the stall
    described in §6.

## Errata (added in Phase 4)

This report is kept as written, apart from the marked line. Phase 3 (independent
review) found:
* **Vitest exit code.** All 112 tests passed, but Vitest reported one unhandled error
  (`event.target.setPointerCapture is not a function`, from `sonner` in jsdom) and
  `npm test` exited with code 1 on every run. Fixed in Phase 4: see
  [PHASE-4-REPORT.md](PHASE-4-REPORT.md).

## 9. Git status

* Omitted from this public copy (it described the earlier development repository).
