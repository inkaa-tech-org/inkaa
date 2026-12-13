# Design System (`DESIGN-SYSTEM.md`)

INKAA's visual system enforces strict editorial restraint: a two-colour palette, exact vector brand geometry, an asymmetric 12/6/4 grid, and self-hosted optical typography.

---

## 1. Strict Bicolour Palette & Tonal Scales

Per `logos/brand-guide.txt`, INKAA uses **exclusively** two base colours:

| Token              | Hex       | RGB             | Role                                                              |
| ------------------ | --------- | --------------- | ----------------------------------------------------------------- |
| `--inkaa-midnight` | `#101D2C` | `16, 29, 44`    | Dark backgrounds, primary light-mode ink, wordmark dark polarity  |
| `--inkaa-ivory`    | `#F4F2EC` | `244, 242, 236` | Light backgrounds, primary dark-mode ink, wordmark light polarity |

Calculated contrast between `#101D2C` and `#F4F2EC` is **15.20:1**.

### Zero-Accent-Colour Rule

- **No third hue anywhere**—including hover states, `:focus-visible` outlines, form validation errors, success banners, borders, shadows, browser scrollbars, text selection, or WebGL shaders.
- In `src/styles/global.css`, Tailwind CSS v4's default palette is explicitly wiped inside `@theme`:
  ```css
  @theme {
    --color-*: initial;
    --color-midnight: #101d2c;
    --color-ivory: #f4f2ec;
  }
  ```

### Tonal & Alpha Scales (`src/styles/tokens.css`)

All secondary tones are derived strictly via `color-mix(in srgb, ...)`:

- **Midnight-on-Ivory mixtures:** `--inkaa-midnight-90`, `--inkaa-midnight-75`, `--inkaa-midnight-50`, `--inkaa-midnight-20`, `--inkaa-midnight-08`
- **Ivory-on-Midnight mixtures:** `--inkaa-ivory-85`, `--inkaa-ivory-72`, `--inkaa-ivory-45`, `--inkaa-ivory-18`, `--inkaa-ivory-08`
- **Alpha overlays & hairlines:** `--inkaa-midnight-alpha-88`, `--inkaa-midnight-alpha-24`, `--inkaa-midnight-alpha-12`, `--inkaa-ivory-alpha-92`, `--inkaa-ivory-alpha-24`, `--inkaa-ivory-alpha-12`

### Semantic Surface Polarity (`[data-surface='light' | 'dark']`)

Sections declare `data-surface="light"` or `data-surface="dark"` (and `data-header-surface` so the sticky header adapts automatically). Semantic variables resolve contrast cleanly:

- `--surface-bg`, `--surface-fg`, `--surface-muted` (`--inkaa-midnight-75` on light >= `8.1:1`; `--inkaa-ivory-72` on dark >= `8.5:1`)
- `--surface-subtle`, `--surface-border`, `--surface-border-strong`
- `--focus-ring`, `--focus-offset-bg`, `--selection-bg`, `--selection-fg`

---

## 2. Approved SVG Brand Marks & Sizing Rules

All web SVG marks live in `public/brand/` (sanitized copies from `logos/logos/`) and are rendered through `standard image elements`:

| Variant         | File Pattern                             | Intrinsic `viewBox`   | Minimum Web Width                                                         |
| --------------- | ---------------------------------------- | --------------------- | ------------------------------------------------------------------------- |
| Horizontal      | `inkaa-horizontal-{ivory\|midnight}.svg` | `0 0 501.701 181.600` | `>= 180` CSS px (`184px` in header)                                       |
| Standalone Icon | `inkaa-icon-{ivory\|midnight}.svg`       | `0 0 161.384 161.600` | `>= 24` CSS px (`30px+` enforced in component; `40px+` in scene dividers) |
| Stacked         | `inkaa-stacked-{ivory\|midnight}.svg`    | `0 0 341.317 345.603` | `>= 180` CSS px                                                           |
| Wordmark        | `inkaa-wordmark-{ivory\|midnight}.svg`   | `0 0 341.317 154.603` | `>= 180` CSS px                                                           |

### Pairing, Clear Space & Integrity Rules

1. **Polarity Pairing:** Always set the **ivory** logo on **midnight blue** (`[data-surface="dark"]`) and the **midnight** logo on **warm ivory** (`[data-surface="light"]`). Never use `black` or `white` logo variants in web UI.
2. **Transparent Flare:** The Horizon flare opening through the circle must remain strictly transparent—never filled with background colour or replaced by a solid overlay.
3. **Clear Space:** Maintain at least `0.25 × symbol diameter` around the complete logo.
4. **Wordmark Preservation:** The outlined lowercase Avenir Next Demi Bold paths must never be recreated in another typeface or distorted in aspect ratio.
5. **Favicons & Manifest:** Served from `/favicon.ico`, `/favicon-dark.svg`, `/favicon-light.svg`, `/apple-touch-icon.png` (`180×180`), `/icon-dark-{192,512}.png`, `/icon-light-{192,512}.png`, and `/site.webmanifest` (`#101D2C` theme/background).

---

## 3. Asymmetric 12 / 6 / 4 Editorial Grid (`src/styles/grid.css`)

- **Container (`.inkaa-container`):** `max-width: 90rem` (`1440px`), inline padding `clamp(1rem, 3.2vw, 3.5rem)`.
- **Responsive Columns (`.editorial-grid`):**
  - Mobile (`< 768px`): `4` columns
  - Tablet (`768px–1023px`): `6` columns
  - Desktop (`>= 1024px`): `12` columns
  - Gap: `clamp(1rem, 1.5vw, 1.75rem)`
- **Asymmetric Primitives:**
  - `.col-span-full`: full track width (`1 / -1`)
  - `.col-editorial-lead`: columns `1 / 9` on desktop
  - `.col-editorial-aside`: columns `9 / -1` on desktop
  - `.col-editorial-aside-narrow`: columns `10 / -1` on desktop
  - `.col-offset-reading`: columns `4 / 12` on desktop, capped at `68ch` for sustained prose reading
  - `.col-half-start` / `.col-half-end`: `1 / 4` & `4 / 7` on tablet; `1 / 7` & `7 / -1` on desktop
- **Vertical Rhythm:** `.editorial-section` (`clamp(4rem, 7vw, 8.5rem)`) and `.editorial-section--tight` (`clamp(2.5rem, 4.5vw, 5rem)`).

---

## 4. Self-Hosted Fonts & Optical Typography Scale (`src/styles/typography.css`)

All fonts are self-hosted WOFF2 files in `public/fonts/` with `font-display: swap`:

| Family                     | File(s) in `public/fonts/`                                             | Role                                                                   |
| -------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `Instrument Sans Variable` | `instrument-sans-latin.woff2` (`400..700`)                             | Display, headings, UI, and body prose                                  |
| `Newsreader Variable`      | `newsreader-latin.woff2`, `newsreader-latin-italic.woff2` (`200..800`) | Editorial lead paragraphs and reflective prose                         |
| `IBM Plex Mono`            | `ibm-plex-mono-400.woff2`, `ibm-plex-mono-500.woff2`                   | Monospaced domain/scene index codes (`01`–`05`) and technical metadata |
| `Noto Sans Telugu`         | `noto-sans-telugu-inkaa.woff2` (`~1.8 KB` subset)                      | Dedicated shaping for `<span lang="te" class="font-telugu">ఇంకా</span>` |

### Clamp Type Scale

- `.type-display`: `clamp(2.5rem, 1.4rem + 4.4vw, 5.5rem)`, line-height `1.02`, tracking `-0.032em`, `text-wrap: balance`
- `.type-h1`: `clamp(2.125rem, 1.35rem + 3.1vw, 4.25rem)`, line-height `1.06`, tracking `-0.028em`
- `.type-h2`: `clamp(1.625rem, 1.15rem + 1.9vw, 2.75rem)`, line-height `1.12`, tracking `-0.022em`
- `.type-h3`: `clamp(1.25rem, 1.05rem + 0.8vw, 1.75rem)`, line-height `1.24`, tracking `-0.014em`
- `.type-lead`: `clamp(1.125rem, 1rem + 0.45vw, 1.375rem)`, `Newsreader`, line-height `1.55`, max `58ch`
- `.type-body`: `clamp(1rem, 0.96rem + 0.2vw, 1.125rem)`, `Instrument Sans`, line-height `1.65`, max `68ch`
- `.type-small`: `0.9375rem`, line-height `1.55`
- `.type-index`: `0.8125rem`, `IBM Plex Mono`, `tabular-nums`, tracking `0.06em`
- `.font-telugu`: `line-height: 1.45`, `padding-block: 0.1em`, `display: inline-block` to protect Telugu diacritics (`ి`, `ం`, `ా`) from vertical clipping.
