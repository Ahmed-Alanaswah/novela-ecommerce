# Dependencies

* **Node:** `>=22.12`, declared in `engines`. Raised from `>=20.19` because i18next 27 and
  react-i18next 18 need Node 22.
* **Verified on:** Node 26.13.1 / npm 11.20.0, Windows 11, on 2026-12-19.
* **`npm audit`:** 0 vulnerabilities, all and `--omit=dev`. Phase 1 ended at 20 and Phase 0
  had 35.
* **Lockfile:** `npm ci` from an empty `node_modules` succeeds.

## Phase 2 upgrades

Each upgrade was applied on its own and validated (typecheck, lint, tests, build) before
the next. Versions were checked against the npm registry metadata and the projects'
migration guides.

| Package | Phase 1 | Phase 2 | Notes |
|---|---|---|---|
| `vite` | 5.4.21 | **7.3.8** | Clears the dev-server advisories. Vite 8 was not adopted: it needs `@vitejs/plugin-react` 6 and Rolldown, a larger change for no security gain here. |
| `@vitejs/plugin-react` | 4.3 | **5.2.0** | Matches Vite 7. |
| `vitest` | 3.2.7 | **4.1.12** | Config: `execArgv` moved to the top level of `test`. |
| `jsdom` | 26.1.0 | 26.1.0 | Kept. jsdom 31 does not fix the Node 26 `localStorage` clash, so Vitest keeps `--no-experimental-webstorage`. |
| `react-router-dom` 6 | 6.30.6 | **`react-router` 7.18.8** | Imports moved to `react-router`. Clears the open-redirect advisory. Router 8 needs React 19, so it was not adopted. |
| `zod` | 3.25.76 | **4.6.7** | Schemas moved to v4 syntax; `@hookform/resolvers` raised from 3.9 to **7.0.22**. Clears the memory-exhaustion advisory. |
| `eslint` + `@typescript-eslint` | 8.57 + 7.15 (react-hooks 4.6) | **ESLint 10.17 + typescript-eslint 8.76**, `eslint-plugin-react-hooks` **7.1** | Flat config (`eslint.config.js`); `.eslintrc.cjs` removed; zero warnings allowed. |
| `msw` | 2.15.0 | 2.15.0 | Already current. The worker in `public/` matches. |

## Added

| Package | Why |
|---|---|
| `tailwindcss`, `@tailwindcss/vite` 4.3 | Design system (replaces Bootstrap). |
| `tw-animate-css` (dev) | CSS-only enter and exit animations. |
| `radix-ui` 1.9 | Accessible dialog, sheet and dropdown primitives (shadcn/ui pattern). |
| `class-variance-authority`, `clsx`, `tailwind-merge` | Component variants and class merging. |
| `lucide-react` | Icons, tree-shaken per icon. |
| `sonner` | Toasts (theme- and direction-aware). |
| `i18next` 27, `react-i18next` 18 | English and Arabic. |
| `@fontsource-variable/fraunces`, `/manrope`, `/noto-naskh-arabic`, `@fontsource/ibm-plex-sans-arabic` | Self-hosted OFL fonts. |
| `@playwright/test` 1.66, `@axe-core/playwright` 4.14 (dev) | End-to-end and accessibility tests. They use the installed Microsoft Edge, so there is no browser download. |

## Removed

| Package | Why |
|---|---|
| `bootstrap`, `react-bootstrap` | Replaced by Tailwind + Radix. Removed only after every page was migrated. |
| `lottie-react` (with `lottie-web`) | Large, and `lottie-web` uses `eval`. Replaced by static empty and error states. |
| `react-content-loader` | Replaced by Tailwind skeletons. |
| `vite-plugin-svgr` | No SVG-as-component imports remain. |
| `react-router-dom` | Replaced by `react-router` 7. |

## Not adopted

* **React 19:** the brief requires React 18.
* **TanStack Query, any real backend or database:** excluded by the brief.
* **A Motion or animation runtime:** CSS is enough.

## Phase 4 change

| Package | From → to | Why |
|---|---|---|
| `@testing-library/jest-dom` (dev) | `^6.10.0` → `~6.9.1` | npm marks 6.10.0 as deprecated: "Incorrect minor release with breaking changes … Use 6.9.1 for the 6.x line". `~` keeps it on 6.9.x (a caret range would resolve to 6.10.0 again). No other dependency changed. Verified with the full Vitest suite (3 consecutive runs). |

## Install scripts

npm 11 reports that the `esbuild` and `msw` postinstall scripts are not allowed, so they do
not run. Neither is needed:
* esbuild ships its binary as an optional dependency.
* The MSW worker is committed in `public/`.

After an MSW upgrade, regenerate the worker with `npx msw init public`.
