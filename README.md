# INKAA

A private, static corporate website built with React, TypeScript, Vite and Tailwind CSS. It describes early-stage work on terrestrial robotics and four longer-term research environments.

## Run locally

Use the pinned pnpm version in package.json. Install dependencies with `pnpm install --frozen-lockfile`. Run `pnpm dev` to build, serve and rebuild on source edits. Refresh after each rebuild. Use `PREVIEW_PORT=4677 pnpm preview` to serve an existing build on a different loopback port.

## Architecture

- `scripts/build.mjs` prepares approved assets, builds hashed browser bundles and a separate server renderer, then writes static HTML, a sitemap index and its child sitemap. Only `dist/` is public output.
- `src/pages/catalog.tsx` registers the 27 public routes and custom error page. The static renderer in `src/render.tsx` adds metadata, navigation, structured data and the footer. New routes must also be added to the build audit and route tests.
- `src/lib/collections.ts` reads trusted local MDX for domains, technology and applications. YAML front matter passes through Zod before server-side rendering. Keep all drafts and future sections outside the published registry.
- `src/pages/Home.tsx` composes seven sections. The five original panoramas, interactive particle globe, SVG illustrations, interactive SVG mascot and WebGL star field use the local INKAA marks and the midnight and ivory palette. Only Our Story displays the Telugu name.
- `src/scripts/client.ts` loads navigation and motion enhancements. Contact opens email drafts by default. Only a configured enquiry endpoint loads React in the browser to hydrate the form. Leave the endpoint unset for local review.
- The production site URL, enquiry endpoint and optional Turnstile public key are configured through the three PUBLIC_ settings in DEPLOYMENT.md. Never put private values in those settings.

## Verify

Run `pnpm verify` for TypeScript, lint, formatting, build, output audit, Chromium and WebKit with axe. Playwright uses its own server on port 4681 by default. Run `pnpm test:lighthouse` separately on an idle machine. Run `pnpm test:visual` for desktop and mobile review images under `reports/cinematic/visual/`.

Keep backups, reports, source artwork and the server renderer private. The original Astro site is archived locally under `.backups/`. No public deployment is part of this migration.
