# Accessibility Architecture (`ACCESSIBILITY.md`)

INKAA's public website targets **WCAG 2.2 Level AA** conformance across keyboard navigation, screen readers, multi-script typography, reduced-motion preferences, and JavaScript-disabled browsing.

---

## 1. Colour Contrast & Focus Visibility

- **Base Palette Contrast:** `#101D2C` (`--inkaa-midnight`) and `#F4F2EC` (`--inkaa-ivory`) yield a **15.20:1** contrast ratio, exceeding WCAG AAA (`7:1`) and AA (`4.5:1`).
- **Muted Text Scales:** `--inkaa-midnight-75` on Ivory (`>= 8.1:1`) and `--inkaa-ivory-72` on Midnight (`>= 8.5:1`) preserve strong readability without introducing a third hue.
- **High-Visibility `:focus-visible` Ring (`src/styles/global.css`):**
  ```css
  :focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 3px;
    box-shadow: 0 0 0 2px var(--focus-offset-bg);
  }
  ```
  Because `--focus-ring` and `--focus-offset-bg` swap dynamically under `[data-surface='light']` and `[data-surface='dark']`, focus rings remain distinct on every section.
- **Anchor Heading Scroll Clearance:** `h1, h2, h3, h4` apply `scroll-margin-top: calc(var(--header-height) + 1.5rem)` so in-page anchor targets are never obscured by the sticky header.

---

## 2. Landmarks, Skip Link & Heading Hierarchy

- **Skip Link (`src/render.tsx`):** The first focusable element in `<body>` is `<a href="#main-content" class="skip-link">Skip to main content</a>`, moving keyboard focus directly to `<main id="main-content" tabindex="-1">`.
- **Landmarks:** Every page provides `<header id="site-header">`, `<nav aria-label="Primary navigation">`, `<main id="main-content">`, `<footer id="site-footer">`, and labelled `<section aria-labelledby="...">` regions.
- **Heading Discipline:** Every route maintains strictly **one `<h1>`** and logical `h1 -> h2 -> h3` progression with zero skipped heading levels.

---

## 3. Navigation Keyboard & Focus Management (`src/scripts/navigation.ts`)

### Desktop Editorial Dropdowns (`>= 1024px`)

- Parent links (`Domains`, `Technology`, `Applications`, `Company`) navigate directly to their landing pages, while adjacent `<button>` toggles (`aria-expanded`, `aria-controls`) expand the full-width editorial dropdown panel.
- Pressing **`Escape`** closes any open desktop panel and returns focus to its triggering toggle button.
- Clicking outside `#site-header` or resizing below `1024px` closes open panels cleanly.

### Mobile Navigation Drawer (`< 1024px`)

- Toggle button (`#mobile-menu-toggle`) satisfies `>= 44×44px` minimum hit target (`min-width: 2.75rem; min-height: 2.75rem`), `aria-expanded`, and `aria-controls="mobile-nav-drawer"`.
- Drawer uses `role="dialog"`, `aria-modal="true"`, `aria-label="Site navigation"`, and `overscroll-behavior: contain`.
- **Background `inert` Locking:** Opening the drawer sets `inert` on `#main-content`, `#site-footer`, and `.site-header__bar` so background links cannot receive Tab or assistive-technology focus.
- **Focus Trap & Restoration:** `Tab` and `Shift+Tab` cycle strictly among focusable controls inside `#mobile-nav-drawer`; opening moves focus to `#mobile-menu-close`; pressing **`Escape`** or clicking Close restores focus to `#mobile-menu-toggle`.
- **No-JS Fallback:** `<noscript>` inside `Header.tsx` renders an accessible native `<details>/<summary>` navigation disclosure below `1024px`.

---

## 4. Telugu Script Shaping & Multi-Script Care

- Only on Our Story, the Telugu word **ఇంకా** (_inkaa_) is always marked semantically with `<span lang="te" class="font-telugu">ఇంకా</span>` and styled with `line-height: 1.45` and `padding-block: 0.1em` (`display: inline-block`) using self-hosted `noto-sans-telugu-inkaa.woff2`.
- `scripts/prepare-assets.mjs` subsets `Noto Sans Telugu` retaining Telugu Unicode block codepoints plus joiners (`\u200C`, `\u200D`, `\u0C4D`, `\u25CC`) so virama/anusvara/vowel diacritics shape accurately without vertical clipping.

---

## 5. Forms, Motion & JavaScript-Disabled Access

- **`/contact` (`src/components/contact/ContactForm.tsx`):**
  - Radio categories sit inside `<fieldset><legend>Enquiry category</legend>`.
  - Every input has an explicit `<label htmlFor=...>`, inline validation messages linked via `aria-invalid="true"` and `aria-describedby`, and automatic focus placement on the first invalid control upon submit.
  - Status banners and submission feedback use `role="status"` / `role="alert"` and `aria-live="polite"`.
  - Honeypot field (`.honeypot-field`) sets `tabIndex={-1}` and `aria-hidden="true"`.
- **Reduced Motion & No-JS:** The site skips WebGL initialisation under `prefers-reduced-motion: reduce`; GSAP animations resolve cleanly to visible text; all 28 HTML routes render full content without JavaScript.

---

## 6. Automated Audit Scope (`tests/a11y/axe.spec.ts`)

- Runs `@axe-core/playwright` with tags `['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']` across **all 28 built HTML routes** (27 HTTP `200` routes plus `/404`) in both **Chromium** and **WebKit** via `pnpm test:e2e`.
- Verifies single `<h1>`, non-skipped heading hierarchy, skip-link keyboard jump, desktop Escape focus restoration, and mobile drawer focus trap + `inert` + Escape focus restoration.
