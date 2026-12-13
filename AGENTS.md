# Repository Working Rules (`AGENTS.md`)

This document defines mandatory operational, confidentiality, and quality boundaries for any contributor or coding agent working inside the INKAA corporate website workspace.

---

## 1. Confidentiality & Workspace Boundaries

1. **Workspace Isolation:** Work exclusively inside `/Users/tejreddym/Desktop/inkaa_tech`. Never search parent directories, inspect unrelated engineering folders or private repositories, or follow symbolic links pointing outside the workspace.
2. **Approved Sources Only:** Use only the supplied brand masters in `logos/` and explicitly approved public positioning in `src/` and these documentation files. Never upload local files or assets to external services.
3. **Zero Internal Disclosure:** Never embed or reference unreleased product names, internal prototypes, experimental milestones, CAD files, proprietary datasets, private street addresses, personal usernames, local filesystem paths, credentials, or internal email addresses anywhere in `src/`, `public/`, or `dist/`—including HTML comments, JSON-LD, SVG `<title>`/`<desc>`/`<metadata>`, alt text, filenames, CSS, JS, or manifests.
4. **Private Pre-Release Posture:** Do **not** deploy publicly, configure external DNS, or push code to any remote repository without explicit authorisation from the project owner.
5. **Original Implementation:** Do not copy source code, layout templates, graphics, models, or copy from external open-source websites or third-party corporate themes.

---

## 2. Early-Stage Honesty Rules

Represent INKAA truthfully at all times as an **early-stage deep-technology organisation** developing robotics, autonomy, and intelligent systems across five environments—**starting with land**:

- **Never fabricate** customers, contracts, deployed fleets, field-proven performance figures, benchmarks, patents, certifications, founding dates, leadership biographies, street addresses, phone numbers, or email addresses.
- **Keep `/insights` drafts unpublished** (`published: false` in `src/content/insights/*.mdx`) until formally reviewed and approved. Do not generate `/rss.xml` while zero articles are published.
- **Keep prepared future routes unpublished:** `src/templates/unpublished/` (`careers.astro`, `careers-slug.astro`, `newsroom.astro`, `press.astro`, `partners.astro`) and placeholder entries in `src/content/careers/` and `src/content/newsroom/` must remain excluded from `src/pages/`, navigation, sitemaps, and `dist/`.
- **Honest `/contact` states:** When `PUBLIC_CONTACT_ENDPOINT` is unset, `/contact` must display its honest pre-release inactive state and refuse to fake a `200 OK` submission.

---

## 3. Asset, Design & Architectural Boundaries

1. **Never hand-edit `public/`:** All files in `public/` are generated or copied deterministically by `pnpm prepare:assets` (`scripts/prepare-assets.mjs`) and `pnpm generate:og` (`scripts/generate-og.mjs`), governed by `scripts/public-asset-allowlist.json`.
2. **Strict Bicolour Contract:** Only `#101D2C` (`--inkaa-midnight`) and `#F4F2EC` (`--inkaa-ivory`) and their `color-mix()` mixtures/transparencies may be used anywhere in CSS, SVG, or WebGL shaders. Tailwind's palette reset (`--color-*: initial`) in `src/styles/global.css` must remain intact.
3. **Zero Inline Script/Style Bloat:** Keep `build.inlineStylesheets: 'never'` in `astro.config.mjs`, omit Astro `client:*` directives on React components (hydrating `/contact` via `src/scripts/contact-mount.ts`), and avoid inline `style={{...}}` props so `script-src 'self'` and `style-src 'self'` hold without `'unsafe-inline'`.
4. **No Production Source Maps:** Keep `vite.build.sourcemap: false` in `astro.config.mjs`.

---

## 4. Verification Gates

Before considering any change ready for review, run and confirm zero errors across:

```bash
pnpm typecheck      # astro check && tsc --noEmit
pnpm lint           # eslint . (Astro + TypeScript + jsx-a11y)
pnpm format:check   # prettier --check across src/, scripts/, tests/, root config & docs
pnpm build          # astro build into dist/
pnpm audit:build    # recursive dist/ allowlist, metadata, secret/leakage & CSP verification
pnpm test:e2e       # Playwright Chromium + WebKit + @axe-core/playwright WCAG 2.2 AA
```

Or run the combined pipeline:

```bash
pnpm verify
```

Additional periodic and pre-release checks:

- `pnpm audit:deps` — Generates `reports/dependency-audit.md` from `pnpm audit --json`.
- `pnpm test:lighthouse` — Audits representative built routes against `scripts/preview-server.mjs` and writes `reports/lighthouse-report.md`.
- Keep all `reports/` artefacts and root `*.md` documentation files strictly outside `public/` and `dist/`.
