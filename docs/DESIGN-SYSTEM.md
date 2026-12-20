# NOVELA design system

Direction: **Editorial Minimal.**
* Generous whitespace, a premium serif display face and a quiet sans for UI.
* Warm neutrals with one deep-emerald accent.
* Few borders, soft shadows, motion only where it explains something.

> NOVELA is a provisional portfolio brand, not a verified commercial trademark.

Source of truth: `src/styles/globals.css` (Tailwind CSS 4 `@theme` and CSS variables).

## Brand

* **Wordmark** (`src/components/brand/Wordmark.tsx`):
  * "NOVELA" in Fraunces capitals with wide tracking, preceded by a small emerald diamond.
  * Always rendered left-to-right (`lang="en" dir="ltr"`), also in Arabic.
* **Favicon** (`public/favicon.svg`): an "N" monogram on an emerald rounded square.

## Colour tokens

Use the semantic names (`bg-background`, `text-muted-foreground`, …), never raw colours.

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | `#f6f2ea` | `#12110e` | Page |
| `surface` | `#fcfaf6` | `#1b1a16` | Cards, panels, dialogs |
| `surface-muted` | `#eee7db` | `#24221d` | Image wells, hovers |
| `foreground` | `#1e1b16` | `#f1ece3` | Text |
| `muted-foreground` | `#5e564b` | `#ada493` | Secondary text |
| `border` | `#e0d6c6` | `#322e27` | Hairlines |
| `primary` | `#0e5543` | `#6cc4a4` | Emerald accent, primary buttons, focus ring |
| `primary-foreground` | `#f8f5ee` | `#0a1f18` | Text on primary |
| `accent` | `#e8dcc6` | `#2c2820` | Badges, soft highlights |
| `destructive` | `#a3372a` | `#ef8a76` | Errors, removal |
| `warning` | `#8a5a12` | `#e2b56a` | Low stock |

Contrast (WCAG 2.x):
* Text pairs: 5.3–16.5:1 in light and 6.4–16.1:1 in dark.
* Input borders: at least 3.5:1 (light) and 4.1:1 (dark).
* axe colour-contrast checks pass in EN-light and AR-dark on every page tested.

## Typography

| Role | Latin | Arabic |
|---|---|---|
| Display (`font-display`) | Fraunces Variable | Noto Naskh Arabic Variable |
| UI and body (`font-sans`) | Manrope Variable | IBM Plex Sans Arabic |

All four are SIL Open Font License fonts, self-hosted from `@fontsource`, and subsetted by
`unicode-range`.

Fluid scale:

| Token | Size | Line height |
|---|---|---|
| `text-display` | `clamp(2.6rem … 5.25rem)` | 1.02 |
| `text-headline` | `clamp(1.9rem … 3rem)` | 1.1 |
| `text-title` | 1.375rem | 1.3 |
| `text-eyebrow` | 0.75rem, uppercase, tracked | 1.2 |

Arabic gets `letter-spacing: 0` everywhere (tracking breaks joined letters) and a taller
body line height (1.7). Prices use `.tabular` figures and are always rendered by `<Price>`
(`<bdi dir="ltr">`, no wrapping) so they read left-to-right in Arabic; see I18N.md.

## Shape, depth, motion

* Radii: `sm` 0.375rem, `md` 0.625rem, `lg` 1rem, `xl` 1.5rem. Buttons and pills are fully
  rounded.
* One shadow, `shadow-soft`, used sparingly.
* Easing `ease-editorial` (`cubic-bezier(0.22, 1, 0.36, 1)`).
* Fades and zooms come from `tw-animate-css`, on dialogs, sheets, menus and the hero.
* `prefers-reduced-motion: reduce` sets durations to ~0. Theme changes briefly cross-fade
  colours.

## Components (`src/components/ui`)

| Component | Notes |
|---|---|
| `Button` | `cva` variants: primary, secondary, outline, ghost, link, destructive. Sizes sm, md, lg, icon. Forwards refs (needed by React Hook Form and Radix `asChild`). |
| `Input`, `NativeSelect`, `PasswordInput` | Shared field styling; native `<select>` for reliable mobile and assistive-tech behaviour; show/hide password. |
| `Label`, `Field` | `Field` wires `id`, `aria-invalid`, `aria-describedby` and hint, status and error text. |
| `Badge`, `Skeleton` | Availability badges; content-shaped loading placeholders. |
| `Dialog`, `Sheet` | Radix dialog. Sheet sides are logical (`start` / `end`), so they flip in RTL. |
| `DropdownMenu` | Radix menu (language, theme, account), keyboard support built in. |
| `Toaster` | sonner, follows theme and direction. |

Feedback (`src/components/feedback`): `PageFallback`, `EmptyState`, `ErrorState` (with
retry), `FormError` (`role="alert"`), `ProductGridSkeleton`.

## Layout and RTL

* Logical utilities only (`ms-*`, `pe-*`, `start-*`, `text-start`), so one stylesheet serves
  both directions.
* Directional icons (arrows, chevrons) flip with `rtl:-scale-x-100`.
* `.container-page` sets the page width and gutters. Breakpoints are Tailwind's plus `xs`.

## Focus and accessibility

* Every interactive element shows a 2 px `ring` outline on `:focus-visible`.
* Skip link, landmark regions, one `h1` per page, and focus moved to `<main>` with the
  title announced on navigation.
* Icon-only controls have accessible names that contain their visible text (WCAG 2.5.3).

## Themes

* `light`, `dark` or `system` (default), stored in `localStorage` as `novela:theme`.
* `index.html` applies the class and `color-scheme` before the first paint, so there is no
  flash.
* `ThemeProvider` follows the system setting live and updates `<meta name="theme-color">`.
