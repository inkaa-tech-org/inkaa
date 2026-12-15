# Deployment & Pre-Release Operations (`DEPLOYMENT.md`)

> **Private Pre-Release Notice:** Do **not** deploy this website to a public host, configure public DNS, or push code to a public repository without explicit authorisation from the INKAA owner.

---

## 1. Build Output & Static Hosting Model

Running `pnpm build` emits a pure static bundle into `dist/` with external styles, hashed JavaScript and no source maps.

Netlify runs `pnpm build && pnpm audit:build` and publishes only `dist/`. Leave form handling, injected analytics and third-party scripts off. Verify these settings in the target Netlify project before release.

---

## 2. Environment Variables

Set these variables **before** running `pnpm prepare:assets` and `pnpm build` (since `scripts/build.mjs`, `SeoHead.tsx`, `public/robots.txt`, `public/_headers`, and `src/pages/Contact.tsx` bake public values at build time):

| Variable                    | Default              | Production Requirement                                           |
| --------------------------- | -------------------- | ---------------------------------------------------------------- |
| `PUBLIC_SITE_URL`           | `https://inkaa.tech` | Canonical HTTPS origin (`https://inkaa.tech`, no trailing slash) |
| `PUBLIC_CONTACT_ENDPOINT`   | Unset (`""`)         | Leave unset for the approved email-only contact experience.      |
| `PUBLIC_TURNSTILE_SITE_KEY` | Unset (`""`)         | Leave unset for this release.                                    |

> **Important:** Because `scripts/prepare-assets.mjs` writes `public/robots.txt`, `public/llms.txt`, and `public/_headers` using `PUBLIC_SITE_URL`, `PUBLIC_CONTACT_ENDPOINT`, and `PUBLIC_TURNSTILE_SITE_KEY`, `pnpm build` executes `prepare-assets` and `generate-og` before bundling so `dist/` always reflects the active environment variables.

---

## 3. Static Host Headers (`public/_headers`)

`pnpm prepare:assets` generates `public/_headers` (copied verbatim to `dist/_headers`) from `src/lib/csp.mjs`:

- Applies `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, and strict `Content-Security-Policy` (including `frame-ancestors 'none'` and `upgrade-insecure-requests`) on `/*`.
- Applies `Cache-Control: public, max-age=31536000, immutable` on `/assets/*` and `/fonts/*`, and `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` on `/scenes/*`.

If your hosting provider does not read `_headers` files natively, mirror every header rule in `src/lib/csp.mjs` into the host's edge header configuration. Netlify configuration is provided in `netlify.toml` (`command = "pnpm build"`, `publish = "dist"`, `pretty_urls = true`).

---

## 4. Clean URLs & 404 Handling

- The build generates flat HTML files for interior routes (`dist/<route>.html`) alongside `dist/index.html` and `dist/404.html`. Canonical URLs omit trailing slashes except at the root, preventing directory trailing-slash redirects on Netlify.
- Locally, `pnpm preview` (`scripts/preview-server.mjs`) resolves clean routes with HTTP `200`, serves `/404` and unknown paths using `dist/404.html` with HTTP status **`404`**, and injects exact production security headers (omitting `upgrade-insecure-requests` on local `http://`).
- Ensure the production static host serves `404.html` with HTTP status `404` (never `200`) for unknown routes.

---

## 5. Build & Pre-Deploy Sequence

```bash
pnpm install
pnpm prepare:assets
pnpm generate:og
pnpm verify
pnpm audit:deps
pnpm test:lighthouse
```

## 6. Owner review before public launch

- The approved channel for enquiries and grievances is hi@inkaa.tech, hosted on Gmail. Test sending and receiving a message with permission. Confirm mailbox access, deletion procedures and actual email and Netlify log retention with the owner. Update the privacy notice if the configuration changes.
- Obtain approval for the registered office, CIN, telephone number, any applicable fax and the named person for enquiries and grievances. Add them alongside the company name and email on the homepage before launch. The telephone and address have deliberately been deferred. See [MCA Rule 26](https://www.mca.gov.in/Ministry/pdf/CompaniesThridAmendementRules_28072016.pdf#page=10).
- Have counsel review the terms, privacy notice, grievance arrangements and applicable commencement dates. See the [2011 Rules](https://meity.gov.in/sites/upload_files/dit/files/GSR313E_10511%281%29.pdf), [DPDP commencement notification](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf#page=2) and [2025 Rules](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf#page=24). Compare actual service settings with [Netlify](https://www.netlify.com/privacy/) and [Google](https://policies.google.com/privacy?hl=en).
- On an authorised preview, verify HTTPS, clean URLs, 404 status, security headers, the final canonical origin and no unexpected cookies or external requests. Check navigation on physical iOS and Android devices. After final approval, verify the public policies match the released configuration.
