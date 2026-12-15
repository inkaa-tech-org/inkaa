# Public Content & Disclosure Policy (`PUBLIC-CONTENT-POLICY.md`)

This policy defines what may appear on INKAA's public website and what must remain strictly confidential or gated prior to formal approval.

---

## 1. Approved Public Framing

Public pages may accurately communicate only the following approved facts:

- **Identity:** INKAA is an early-stage deep-technology organisation developing robotics, autonomy, and intelligent systems across five physical environments—**Land**, **Sky**, **Water**, **Space**, and **Underground**—**starting with land**.
- **Brand Origin:** The name derives from the Telugu word **ఇంకా** (_inkaa_, meaning “more”), paired with the Horizon flare mark representing insight breaking beyond current limits.
- **Technology Architecture:** Four interlocking disciplines—Autonomy, Robotics, Intelligence, and Simulation—guided by simulation-first verification and human accountability.
- **Intended Application Areas:** Defence and Security (first priority), Industrial Logistics, Infrastructure and Emergency Response, framed strictly as **intended public-purpose research directions**, not active commercial deployments.

---

## 2. Prohibited Claims & Disclosures

Never publish any of the following without explicit, documented executive/legal approval:

1. **Unapproved Technical Assets:** Internal project codenames, prototype names, hardware specifications, CAD models, sensor stacks, training datasets, simulation metrics, or milestone timelines.
2. **Confidential Operational Details:** Private office locations, street addresses, facility coordinates, internal usernames, or internal email accounts.
3. **Fabricated Commercial Proof:** Unapproved customer names, defence or industrial contracts, active field deployments, fleet counts, reliability percentages, patents, or regulatory certifications.
4. **Biographical & Corporate Claims:** Unverified founding dates, team sizes, investor claims, or executive biographies.

---

## 3. Unpublished Templates & Drafts Policy

- **`/insights` (`src/content/insights/*.mdx`):** Initial editorial drafts remain `published: false`. The `/insights` index explicitly states its pre-publication status, emits zero `/insights/[slug]` HTML pages, and omits `/rss.xml`.
- **Prepared Templates (`src/templates/unpublished/`):** `/careers`, `/careers/[slug]`, `/newsroom`, `/press`, and `/partners` exist solely as typechecked architectural templates outside `src/pages/`. They must not be linked in navigation, listed in sitemaps, or built into `dist/` until verified public content is approved.

---

## 4. Legal & Governance Pages Review Requirement

The four governance pages currently published in `src/pages/`:

- `/privacy` (`src/pages/Legal.tsx`)
- `/terms` (`src/pages/Legal.tsx`)
- `/accessibility` (`src/pages/Legal.tsx`)
- `/security` (`src/pages/Legal.tsx`)

Both `/privacy` and `/terms` carry an explicit **Pre-release legal review notice** (`Draft pending formal legal sign-off`). Formal review and sign-off by qualified legal counsel is **mandatory** prior to public launch, commercial engagement, or activation of `PUBLIC_CONTACT_ENDPOINT`.

---

## 5. Contact & Enquiry Boundaries

- The public company name is INKAA TECHNOLOGIES PVT LTD. The approved public contact address is hi@inkaa.tech.
- Never invent placeholder contact emails (`@inkaa...`) or phone numbers anywhere on `/contact`, `/security`, `/privacy`, or in `<footer>` or JSON-LD.
- Until `PUBLIC_CONTACT_ENDPOINT` is wired to an approved, audited intake backend, `/contact` must display its pre-release inactive state honestly.
