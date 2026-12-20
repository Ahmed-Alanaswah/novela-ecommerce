# Asset provenance

Every visual asset in this repository is original to the project or openly licensed. There
are **no hotlinks, stock photographs, or third-party brand assets.**

## Catalog and editorial illustrations

| Files | Origin |
|---|---|
| `public/images/catalog/product-*.svg` (24) | Generated for this project by `scripts/generate-catalog-art.mjs` |
| `public/images/catalog/category-*.svg` (5) | Same generator |
| `public/images/catalog/hero.svg`, `collection-linen.svg`, `collection-home.svg` | Same generator |

* **How they were made:** the generator draws flat still-life SVGs (garments on hangers,
  objects on a plinth) from simple shapes and the NOVELA palette.
* **Reproducible:** it is deterministic, and `npm run art:generate` reproduces the
  committed files byte for byte (verified 2026-12-19).
* **Size:** 32 files, 78 KiB in total; the largest is 6.3 KiB.
* **Loading:**
  * Images carry `width` and `height`, so there is no layout shift.
  * They load lazily below the fold; the hero loads eagerly with `fetchpriority="high"`.
  * Each has a meaningful `alt` text in the current language.
* **Labelling:** the product page labels the image "Illustration — original artwork for
  this demo".

### Photography blocker

No suitably licensed product photography was available for this phase, so the catalog
uses illustrations instead of photos. Copying commercial product images was ruled out. To
add photography later, use only images you own or that have a licence allowing this use,
and record each file's source and licence in this table.

## Brand

* `src/components/brand/Wordmark.tsx` and `public/favicon.svg` were drawn for this project.
* NOVELA is a provisional portfolio name. It has not been checked against trademark
  registers and must not be presented as a real store.

## Fonts (self-hosted via `@fontsource`)

| Font | Licence |
|---|---|
| Fraunces | SIL Open Font License 1.1 |
| Manrope | SIL Open Font License 1.1 |
| IBM Plex Sans Arabic | SIL Open Font License 1.1 |
| Noto Naskh Arabic | SIL Open Font License 1.1 |

## Icons

`lucide-react` (ISC licence), bundled per icon. There are no icon fonts or external CDNs.

## Removed

* Lottie animation JSON files (`src/assets/lottieFiles/*`).
* The old SVG icons (`src/assets/svg/*`), the Vite logo, and the previous placeholder
  images.
