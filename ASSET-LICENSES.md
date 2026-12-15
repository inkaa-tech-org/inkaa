# Asset Provenance & Licences (`ASSET-LICENSES.md`)

This document records the provenance, copyright ownership, and licensing terms for all brand artwork, typography, and software dependencies used in the INKAA corporate website.

---

## 1. Proprietary INKAA Brand Artwork (`logos/` -> `public/brand/`, `public/og/`, Icons)

- **Owner:** INKAA (proprietary brand marks; all rights reserved).
- **Source Masters in Workspace:**
  - `logos/brand-guide.txt` and `logos/brand-story.txt`
  - Vector & raster brand logo masters under `logos/logos/` (`horizontal`, `icon`, `stacked`, `wordmark` in `ivory`, `midnight`, `black`, `white`)
  - Digital favicons and app icons under `logos/digital/` (`favicon-dark.ico`, `favicon-dark.svg`, `favicon-light.svg`, `icon-dark-180.png`, `icon-dark-192.png`, `icon-dark-512.png`, `icon-light-192.png`, `icon-light-512.png`)
  - Social reference guidelines under `logos/social/usage.txt` (note: `logos/social/inkaa-social-preview.png` is an internal reference proof sheet and is excluded from `public/` and `dist/`).
- **Web Publishing Rules:** Only `ivory` and `midnight` SVG variants are copied into `public/brand/` via `scripts/prepare-assets.mjs` with XML comments and editor metadata stripped. Open Graph cards in `public/og/` are deterministically rendered from the exact Horizon flare and wordmark vector paths.
- **Wordmark Typeface Note:** The lowercase wordmark in the supplied SVG masters is outlined _Avenir Next Demi Bold_; the underlying font binary is not distributed in this repository.

---

## 2. Self-Hosted Open-Source Typography (`public/fonts/`)

All web fonts are bundled from official Fontsource packages (`devDependencies`), copied or subsetted into `public/fonts/`, and served from the primary origin under the **SIL Open Font License, Version 1.1 (OFL-1.1)**:

| Font Family          | Source Package                         | Public File(s)                                                                                 | Licence                   |
| -------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------- |
| **Instrument Sans**  | `@fontsource-variable/instrument-sans` | `instrument-sans-latin.woff2`                                                                  | SIL Open Font License 1.1 |
| **Newsreader**       | `@fontsource-variable/newsreader`      | `newsreader-latin.woff2`, `newsreader-latin-italic.woff2`                                      | SIL Open Font License 1.1 |
| **IBM Plex Mono**    | `@fontsource/ibm-plex-mono`            | `ibm-plex-mono-400.woff2`, `ibm-plex-mono-500.woff2`                                           | SIL Open Font License 1.1 |
| **Noto Sans Telugu** | `@fontsource/noto-sans-telugu`         | `noto-sans-telugu-inkaa.woff2` (subsetted via `subset-font` to `ఇంకా` + Telugu shaping joiners) | SIL Open Font License 1.1 |

---

## 3. Core Runtime & Build Dependencies (`package.json`)

INKAA's application code is written originally within this workspace without copying external website templates or open-source page logic. Key third-party packages installed via `pnpm`:

| Package                                                                                      | Role                                                                 | Typical Upstream Licence                                                                                                        |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `vite`, `@mdx-js/mdx`, `yaml`                                                                | Browser and server builds, MDX and front matter                      | MIT                                                                                                                             |
| `tailwindcss`, `@tailwindcss/vite`                                                           | Utility CSS engine (locked to `#101D2C` & `#F4F2EC`)                 | MIT                                                                                                                             |
| `react`, `react-dom`                                                                         | Isolated `/contact` form UI hydration                                | MIT                                                                                                                             |
| `zod`                                                                                        | Schema validation for content collections & `/contact`               | MIT                                                                                                                             |
| `three`                                                                                      | WebGL rendering context for procedural GLSL Horizon shaders          | MIT                                                                                                                             |
| `gsap`                                                                                       | ScrollTrigger & reduced-motion choreography                          | Standard GreenSock (No-Charge) Licence — verify commercial/SaaS terms if future paid products require Club/Commercial licensing |
| `@resvg/resvg-js`, `subset-font`                                                             | Build-time OG card rasterisation & WOFF2 subsetting                  | MPL-2.0 / MIT (verify exact transitive notices in `node_modules/` if distributing binaries)                                     |
| `@playwright/test`, `@axe-core/playwright`, `lighthouse`, `eslint`, `prettier`, `typescript` | Development testing, accessibility, performance, and static analysis | Apache-2.0 / MPL-2.0 / MIT                                                                                                      |

_Note: Always consult each package's `LICENSE` file in `node_modules/` and run `pnpm licenses list` prior to any external source or binary distribution._

## Original landscapes

The five environment illustrations are procedural compositions generated by `scenes/render.cpp`. They depict research settings and contain no third-party photography or product footage. The renderer maps luminance to mixtures of Midnight Blue and Warm Ivory. Both widths are stored as lossless WebP masters in `scenes/`. The build copies them through the asset preparation script. To regenerate the masters on macOS, run `sh scenes/render.sh` with Xcode command line tools and FFmpeg with libwebp support installed.

The original drawings in `scripts/illustrations.mjs` are conceptual illustrations for INKAA navigation, editorial screens and social cards. The build uses `sharp` (Apache-2.0) to encode their WebP renditions.
