# Phase 4 — final remediation and local acceptance

_2026-12-20. Written before publication; commit references to the earlier development history are omitted from this public copy._

## 1. Summary

The findings from the Phase 3 independent review are fixed or documented. One finding
(C1) concerned the earlier repository's history, which this public snapshot does not
include.

From a clean install, every local gate exits 0:
* typecheck and lint;
* Vitest, three consecutive runs;
* build;
* Playwright on both Edge and bundled Chromium;
* both audits;
* the sensitive-data scan.

The new CI workflow has been validated locally only. It **has not run on GitHub**.

## 2. Phase 3 findings

| ID | Status | What changed | Evidence |
|---|---|---|---|
| C1 | Not applicable here | Concerned the earlier repository's history, which this public snapshot does not include. | — |
| H1 | Fixed | `src/test/setup.ts`: a minimal Pointer Capture implementation (`set`/`has`/`releasePointerCapture`, tracked per element), which jsdom 26 lacks. Errors are not suppressed, and no test or assertion was removed. | Vitest ×3: 125/125, exit 0, no unhandled errors |
| H2 | Fixed (local validation only) | `.github/workflows/ci.yml`. In `playwright.config.ts`, CI uses the bundled Chromium, and `PW_PREBUILT=1` avoids a second build. | §4 |
| M1 | Fixed | `formatPrice` (Arabic: `US$ 89.00`, Latin digits, no bidi controls). `<Price>` = `<bdi dir="ltr">`, now used on every price: cards, product page, cart line, subtotal, orders, order details. `isolateLtr()` for prices inside sentences (confirm dialog, order toast). | `src/utils/money.test.ts`, `src/test/prices.test.tsx`, `evidence/phase4/after-*` |
| M2 | Fixed | Phase 2 errata (Vitest exit code); this report; README; ARCHITECTURE/I18N/MOCK-API/DEPENDENCIES/DESIGN-SYSTEM updated. | — |
| L1 | Fixed | Route errors (400, 404, unknown paths) render inside the layout. The root boundary remains for layout failures. | `src/test/flows.test.tsx` "error page", `after-error-*.png` |
| L2 | Fixed | The "demo API could not start" alert has **Reload page**. `<html data-api-status>` exposes the state. | `src/test/apiStatus.test.tsx`, e2e "service workers blocked" |
| L3 | Deferred | Header count of stale cart items: not in the Phase 4 scope. Orders are still validated by the mock API. | — |
| L4 | Documented | The guest cart belongs to the browser, not the account. | README, MOCK-API.md |
| L5 | Fixed | `waitForApp()` waits for `data-api-status` `ready` (fails fast on `unavailable`). | `e2e/fixtures.ts` |
| L6 | Fixed | Shop listing errors offer **Try again** (not for 404/validation/unavailable). | `src/test/catalog.test.tsx` "listing errors" |
| L7 | Fixed | `@testing-library/jest-dom` `~6.9.1` (6.10.0 is deprecated by its publisher). | DEPENDENCIES.md |
| L8 | Fixed | `.gitattributes` (`* text=auto eol=lf`, binary images/fonts). The index was already all LF, so no file changed. | `git ls-files --eol` |
| L9 | Fixed | `safeRedirect` tests moved to `src/utils/safeRedirect.test.ts`; price tests moved to `money.test.ts`. | — |

A test race found during final validation was fixed. In `prices.test.tsx`, the English
case queried `getByRole("article")`, and related-product cards (also articles) loaded first.
The test now anchors on the product's `<h1>`. The race failed in 3 of 3 clean runs before
the fix and passed in 5 of 5 isolated runs and 3 of 3 full runs after it.

## 3. Files changed in Phase 4

* **Source:**
  * `src/test/setup.ts`
  * `src/utils/money.ts`
  * `src/components/ecommerce/Price.tsx`
  * `src/components/cart/CartLine.tsx`
  * `src/components/cart/OrderSummary.tsx`
  * `src/pages/Cart.tsx`
  * `src/pages/Orders.tsx`
  * `src/pages/OrderDetails.tsx`
  * `src/pages/Shop.tsx`
  * `src/pages/Error.tsx`
  * `src/routes/routes.tsx`
  * `src/hooks/useProducts.ts`
  * `src/components/layout/ApiStatusNotice.tsx`
  * `src/api/client.ts`
  * `src/config/env.ts`
  * `src/vite-env.d.ts`
  * `src/mocks/handlers.ts`
  * `src/i18n/locales/en.ts`
  * `src/i18n/locales/ar.ts`
* **Tests:**
  * `src/utils/money.test.ts`
  * `src/utils/catalogParams.test.ts`
  * `src/test/flows.test.tsx`
  * `src/test/catalog.test.tsx`
  * new: `src/utils/safeRedirect.test.ts`
  * new: `src/test/prices.test.tsx`
  * new: `src/test/apiStatus.test.tsx`
  * `e2e/fixtures.ts`
  * `e2e/journeys.spec.ts`
* **Tooling:**
  * `playwright.config.ts`
  * `package.json` and `package-lock.json` (jest-dom only)
  * `.env.example`
  * new: `.gitattributes`
  * new: `.github/workflows/ci.yml`
* **Docs:**
  * `README.md`
  * `docs/README.md`
  * `docs/ARCHITECTURE.md`
  * `docs/DEPENDENCIES.md`
  * `docs/DESIGN-SYSTEM.md`
  * `docs/I18N.md`
  * `docs/MOCK-API.md`
  * `docs/PHASE-2-REPORT.md` (errata only)
  * new: this report
  * new: `docs/CASE-STUDY.md`
  * new: `docs/evidence/phase4/` (14 PNGs, synthetic data)

## 4. CI

`.github/workflows/ci.yml` is one job on `ubuntu-latest`, with a 25-minute timeout.

* **Triggers:** push to `main`, pull requests, manual dispatch.
* **Safety:**
  * `permissions: contents: read`;
  * `persist-credentials: false`;
  * no secrets, no deployment, no paid services.
* **Concurrency:** group `ci-<workflow>-<PR number or ref>` with `cancel-in-progress`.
* **Steps:**
  1. `actions/checkout@v7`
  2. `actions/setup-node@v7` (Node 26, the current LTS line, matching local verification; `cache: npm`)
  3. `npm ci`
  4. `npm audit --audit-level=moderate`
  5. typecheck
  6. lint
  7. Vitest
  8. **one** `npm run build`
  9. `npx playwright install --with-deps --only-shell chromium`
  10. `npx playwright test`, which serves the existing `dist/` because of `PW_PREBUILT=1`
* **Artifacts:** `actions/upload-artifact@v7` uploads `test-results/` (traces) only on failure, kept for 7 days.

**Validation status:**
* Locally validated: every step's command, run in the same order in a clean copy, with
  `CI=1 PW_CHANNEL=bundled PW_PREBUILT=1`.
* Not validated: the YAML on GitHub's runners (Ubuntu system dependencies,
  `--with-deps`, cache behaviour, action resolution). That needs a push, which is not
  authorized.

Playwright without Edge: the bundled Chromium (Chrome for Testing 161, headless shell)
was downloaded from Playwright's CDN with `npx playwright install chromium`. With
`CI=1 PW_CHANNEL=bundled`, the suite does not use Edge: 51 passed, 1 skipped. The full
Chrome-for-Testing `chrome.exe` could not start on this Windows machine (`spawn UNKNOWN`;
the binary is unsigned and blocked by local code-integrity policy), which is why CI uses the
headless shell (`--only-shell`). This does not apply to Linux runners.

## 5. Final validation

Clean copy of the working tree (271 files, no `node_modules`, no `dist`), Node 26.13.1,
npm 11.20.0, Windows 11:

| Check | Result | Exit |
|---|---|---|
| `npm ci` | 445 packages, 0 vulnerabilities | 0 |
| `npm run typecheck` | no errors | 0 |
| `npm run lint` (`--max-warnings 0`) | no findings | 0 |
| `npm test` run 1 / 2 / 3 | 15 files, **125/125** each run, no unhandled errors | 0 / 0 / 0 |
| `npm run build` | entry 644.49 kB (213.88 kB gzip), CSS 62.00 kB (14.95 kB gzip), MSW chunk 321.99 kB (lazy). Vite's 500 kB chunk warning remains. | 0 |
| `npm audit` / `npm audit --omit=dev` | 0 / 0 vulnerabilities | 0 / 0 |
| Playwright, bundled Chromium (CI mode, prebuilt) | **51 passed, 1 skipped** (41.9 s) | 0 |
| Playwright, Microsoft Edge (local default) | **51 passed, 1 skipped** (1.1 min) | 0 |
| axe-core (inside Playwright) | 0 findings: 9 pages × EN-light/AR-dark × desktop/mobile + signed-in pages | — |
| Sensitive-data scan | 0 hits (§7) | — |
| Invisible/bidi control characters in text files | 0 lines in 178 files | — |

The skipped test is `[mobile] keyboard: skip link, menus and dialogs`, skipped by design:
keyboard navigation is tested on the desktop project, and the mobile project emulates a
touch device.

## 6. Performance

**Mock API latency (the only performance change).** Phase 2 always added MSW's
`delay("real")` (a random 100–400 ms) to every request. Interleaved A/B measurement used
the same production build, with only `VITE_MOCK_LATENCY` changed:
* headless Edge, fresh context, cache disabled, no throttling;
* 11 runs per cell, medians.

| Page | Latency | FCP | LCP | Last API response | Median API time |
|---|---|---|---|---|---|
| Men listing | realistic | 156 ms | 496 ms | 561 ms | 249 ms |
| Men listing | 0 ms | 160 ms | 284 ms | 226 ms | 10 ms |
| Product | realistic | 160 ms | 496 ms | 753 ms | 256 ms |
| Product | 0 ms | 156 ms | 256 ms | 245 ms | 8 ms |

Decision: the default is 0 ms. `VITE_MOCK_LATENCY=realistic` (or a number of ms) is kept
to show loading states. FCP is unchanged, as expected: the delay only affects data.

A throttled run (Slow 4G + 4× CPU, 2 rounds × 5 runs) was dominated by noise (FCP
2–4.5 s for either setting) and is **not** used as evidence.

For reference, the Phase 3 throttled baseline for the men listing was FCP 3868 ms and LCP
6376 ms. Those are lab numbers on one machine, not field Core Web Vitals. Bundle sizes are
unchanged from Phase 3 (±1.5 kB from the new code).

## 7. Security and privacy

* Every file and the production build were scanned for personal data, password hashes,
  e-mail addresses outside `.test` domains and secrets, printing counts and paths only:
  0 findings. The scan was repeated on the published snapshot.
* Screenshots (`docs/evidence/`) were reviewed visually. The Phase 2 and Phase 4 ones show
  only the fictional demo accounts and synthetic catalog data; the Phase 0 and Phase 1
  "before" screenshots show the original app signed out or with the demo account.
* Bidi/invisible control characters (Trojan Source): 0 in all text files.

## 8. Git status

Omitted from this public copy (it described the earlier development repository).

## 9. Follow-ups

* Optional: a manual screen-reader pass, and the stale-cart-count follow-up (L3).
