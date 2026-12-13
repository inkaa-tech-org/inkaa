# Security & Confidentiality Architecture (`SECURITY.md`)

INKAA's public website minimises attack surface through static output isolation, strict browser security headers, deterministic asset allowlisting, and automated build auditing.

---

## 1. Confidentiality & Workspace Boundary

- All engineering, content, and verification work stays strictly inside `/Users/tejreddym/Desktop/inkaa_tech`.
- Internal brand working documents, scripts, tests, `reports/`, and root `*.md` guides remain strictly outside `public/` and `dist/`.
- Zero production source maps are emitted (`vite.build.sourcemap: false` in `scripts/build.mjs`).
- PNG icons and Open Graph images pass through `stripPngMetadata()` (`scripts/prepare-assets.mjs`), stripping `tEXt`, `zTXt`, `iTXt`, `eXIf`, `tIME`, and `pHYs` ancillary chunks.
- Brand SVGs pass through `sanitizeBrandSvg()`, stripping XML comments, `<metadata>`, and editor namespaces (`inkscape`, `sodipodi`, `dc`, `cc`, `rdf`) while asserting only `#101D2C` and `#F4F2EC` hex values appear.

---

## 2. Explicit Public Asset Allowlist (`scripts/public-asset-allowlist.json`)

Only 43 explicit files are permitted inside `public/` (and copied to `dist/` root alongside Vite’s `/assets/*`, `/sitemap*.xml`, and the 28 compiled HTML routes):

- `/_headers`, `/robots.txt`, `/site.webmanifest`
- `/favicon.ico`, `/favicon-dark.svg`, `/favicon-light.svg`, `/apple-touch-icon.png`, `/icon-{dark,light}-{192,512}.png`
- 10 lossless WebP landscapes in `/scenes/`
- 8 sanitized brand SVGs in `/brand/`
- 6 self-hosted WOFF2 fonts in `/fonts/`
- 8 deterministic `1200×630` PNG cards in `/og/`

---

## 3. Strict Content Security Policy & HTTP Security Headers (`src/lib/csp.mjs`)

`src/lib/csp.mjs` is the single shared policy builder consumed by:

1. `src/components/seo/SeoHead.tsx` (`<meta http-equiv="Content-Security-Policy">`)
2. `scripts/prepare-assets.mjs` (`public/_headers` for static hosts)
3. `scripts/preview-server.mjs` (local preview HTTP server headers)

### Enforced Directives

- `default-src 'self'`
- `base-uri 'self'`
- `object-src 'none'`
- `script-src 'self'` (plus `https://challenges.cloudflare.com` **only** when `PUBLIC_TURNSTILE_SITE_KEY` is non-empty)
- `style-src 'self'` (zero `'unsafe-inline'`, zero React inline `style={{...}}`)
- `img-src 'self'`
- `font-src 'self'`
- `connect-src 'self'` (plus `PUBLIC_CONTACT_ENDPOINT` origin **only** when configured)
- `form-action 'self'` (plus `PUBLIC_CONTACT_ENDPOINT` origin **only** when configured)
- `frame-src 'none'` (or `https://challenges.cloudflare.com` **only** when Turnstile is enabled)
- **HTTP-only directives** (omitted from `<meta>` CSP to prevent browser warnings, enforced in `public/_headers` and `preview-server.mjs`):
  - `frame-ancestors 'none'`
  - `upgrade-insecure-requests` (stripped only when `isLocalHttp: true` in `preview-server.mjs`)

### Additional HTTP Security Headers

- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-origin`

---

## 4. `/contact` Submission & Abuse Safeguards (`src/components/contact/`)

- **Schema Validation:** Client-side `zod` schema (`contactSchema.ts`) enforces category allowlist, trimmed string bounds (`name` 2–120, `organisation` <= 140, `message` 20–2500), and email syntax.
- **Honest Unconfigured Behaviour:** When `PUBLIC_CONTACT_ENDPOINT` is empty, no `fetch()` request is attempted and the user receives an explicit pre-release notice (_“Enquiry endpoint is not configured on this pre-release build — nothing was sent.”_).
- **Honeypot Field:** Hidden off-screen `website` input (`tabIndex={-1}`, `aria-hidden="true"`, `.honeypot-field`) silently drops automated bot submissions without network calls.
- **Rate Limiting:** Enforces a `60`-second client-side cooldown via `sessionStorage` (`inkaa_contact_last_submitted_at`), failing gracefully if storage is restricted.
- **Optional Turnstile Hook:** Supports explicit-render Cloudflare Turnstile verification when `PUBLIC_TURNSTILE_SITE_KEY` is set. Any future backend receiving `POST` payloads must enforce server-side validation, Turnstile `siteverify`, IP rate limiting, and CORS restrictions independently.

---

## 5. Automated Security & Dependency Audits

```bash
# Recursive dist/ confidentiality, allowlist, metadata, secret & CSP scan -> reports/security-confidentiality-report.md
pnpm audit:build

# Dependency vulnerability audit -> reports/dependency-audit.md
pnpm audit:deps
```

`scripts/audit-build.mjs` exits non-zero on any `.map` file, `sourceMappingURL`, local path (`/Users/`, `/home/`, `inkaa_tech`), unexpected email, unapproved external URL, developer HTML comment, forbidden PNG chunk, SVG editor metadata, weak CSP (`'unsafe-inline'`/`'unsafe-eval'`), non-allowlisted file, or leaked unpublished route (`/careers`, `/newsroom`, `/press`, `/partners`, `/rss.xml`, or draft `/insights/*`).
