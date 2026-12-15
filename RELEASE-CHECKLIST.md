# Pre-Release Sign-Off Checklist (`RELEASE-CHECKLIST.md`)

Complete and record every gate below before moving INKAA's corporate website from private pre-release status to a public production deployment.

---

## 1. Executive, Legal & Content Approvals

- [ ] **Explicit Owner Authorisation:** Written approval from the INKAA owner to publish the site and push/deploy to the target production environment.
- [ ] **Formal Legal Review:** Qualified legal counsel has reviewed, updated, and signed off on `/privacy` (`src/pages/Legal.tsx`) and `/terms` (`src/pages/Legal.tsx`), and removed the _"Draft pending formal legal sign-off"_ pre-release notices.
- [ ] **Governance Pages Review:** `/accessibility` (`src/pages/Legal.tsx`) and `/security` (`src/pages/Legal.tsx`) reviewed for final operational accuracy.
- [ ] **Public Claims & Honesty Check:** Confirmed that active focus (`01 Land`) vs horizon domains (`Sky`, `Water`, `Space`, `Underground`), `/company`, `/research`, and `/applications/*` contain zero unapproved customers, metrics, locations, or confidential disclosures.
- [ ] **Unpublished Content Confirmation:** Confirmed whether `/insights` essays remain `published: false` and whether `the archived future templates` (`careers`, `newsroom`, `press`, `partners`) remain unpublished for initial launch.

---

## 2. Production Configuration & Backend Wiring

- [x] **`PUBLIC_SITE_URL` Configured:** Defaulted and pinned to `https://inkaa.tech` across `src/lib/site.ts`, `scripts/prepare-assets.mjs`, and `netlify.toml`.
- [ ] **`PUBLIC_CONTACT_ENDPOINT` Configured & Tested:** Connected to an audited backend endpoint enforcing server-side validation, CORS allowlisting, rate limiting, and (if enabled) Turnstile `siteverify`. Verify `/contact` shows active submission state and no longer displays the pre-release inactive banner.
- [ ] **`PUBLIC_TURNSTILE_SITE_KEY` (If Used):** Verified live widget rendering and CSP compatibility (`https://challenges.cloudflare.com` in `script-src` & `frame-src`).
- [ ] **Assets & Headers Regenerated:** `pnpm prepare:assets && pnpm generate:og` executed with final production environment variables so `public/robots.txt`, `public/_headers`, and `<link rel="canonical">` reflect the live origin.

---

## 3. Technical, Security & Quality Gates

- [ ] **Static Checks & Build:** `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, and `pnpm build` exit `0` with zero errors.
- [ ] **Confidentiality & Build Audit:** `pnpm audit:build` passes with `0` findings in `reports/security-confidentiality-report.md` (no source maps, local paths, metadata chunks, or non-allowlisted files in `dist/`).
- [ ] **Dependency Audit:** `pnpm audit:deps` reviewed in `reports/dependency-audit.md` with zero unresolved critical/high production exposures.
- [ ] **E2E & Accessibility (`pnpm test:e2e`):** Playwright suite passes across Chromium and WebKit at all 10 required viewports (`320×568` through `2560×1440`), covering zero horizontal overflow, navigation focus traps, `/contact` states, scroll restoration, WebGL/fallback rendering, reduced motion, JS-disabled readability, and `@axe-core/playwright` WCAG 2.2 AA (`0` violations across all 28 HTML routes).
- [ ] **Lighthouse Verification (`pnpm test:lighthouse`):** Targets verified in `reports/lighthouse-report.md` (Performance `>= 95`, Accessibility `100`, Best Practices `100`, SEO `100`).
- [ ] **Visual Review & Design Critique:** Desktop (`1440×900`) and mobile (`390×844`) captures reviewed across all published routes (`reports/screenshots/` and `reports/design-critique.md`) with zero prohibited UI patterns.

---

## 4. Post-Deploy Smoke Checks

- [ ] Verify HTTP `200` on all 27 published routes and HTTP `404` on `/404` and unknown paths.
- [ ] Inspect live HTTP response headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`) on the production host.
- [ ] Confirm `/sitemap-index.xml`, `/robots.txt`, `/site.webmanifest`, and `/og/*.webp` resolve cleanly with the production origin.
- [ ] Submit one live end-to-end test enquiry through `/contact` and confirm delivery and rate-limit cooldown behaviour.
