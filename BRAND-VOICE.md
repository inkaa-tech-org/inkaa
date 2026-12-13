# Brand Voice & Editorial Standards (`BRAND-VOICE.md`)

INKAA's written voice reflects the character of its engineering: calm, precise, inquisitive, and honest about where the organisation stands today.

---

## 1. Language, Register & Spelling

- **Register:** Natural Indian English written for international technical, institutional, and public readability. Sentences should be direct, unhurried, and free of regional colloquialisms or corporate jargon.
- **Spelling Convention:** Standard **British English** spelling throughout all public copy, UI labels, metadata, and internal documentation:
  - `organisation` (not `organization` in visible copy; note HTML `autoComplete="organization"` uses the standard WHATWG token)
  - `defence` (not `defense`)
  - `programme` (not `program` outside computing contexts)
  - `centre` (not `center` in prose; CSS/technical properties retain standard syntax)
  - `realise`, `optimise`, `visualise`, `prioritise`
  - `behaviour`, `rigour`, `endeavour`, `harbour`
  - `enquiry` (noun/UI label, e.g. _General Enquiry_, _Send enquiry_)
  - `colour`, `bicolour`
  - `licence` (noun) / `license` (verb)
  - `catalogue`
- **Punctuation & Typography:** Use proper typographic quotation marks (`“ ”`, `’`) and horizontal ellipses (`…`) rather than straight ASCII quotes or three periods (`...`) in prose.

---

## 2. Origin & Meaning (`ఇంకా`)

- **Name & Telugu Root:** In Telugu, **ఇంకా** (_inkaa_) means **“more.”** For INKAA, that word expresses the drive to look beyond today's limits and build what comes next.
- **The Horizon Mark:** The circle represents the horizon of current knowledge. The flare opens through its edge, turning an unseen possibility into a clear direction—its light standing for insight, its outward movement for progress.
- **Purpose:** As an early-stage deep-technology organisation with defence and dual-use public responsibility, “more” means greater situational awareness, stronger protective capabilities, and safer outcomes for the people who depend on intelligent machines.
- **Script Presentation:** Only on /company/our-story, render the Telugu word inside `<span lang="te" class="font-telugu">ఇంకా</span>` with generous line height (`1.45`) and vertical padding so Telugu vowel signs and anusvara render cleanly.

---

## 3. Honest Early-Stage Tone

INKAA's public positioning must always distinguish **present engineering focus** from **long-horizon ambition**:

- **Active Focus:** Our work begins on **land**—building foundational autonomy, physical robotics, spatial intelligence, and simulation-first verification in terrestrial environments.
- **Long-Horizon Domains:** **Sky**, **Water**, **Space**, and **Underground** are articulated as long-term architectural horizons unified by shared intelligence, not as active commercial products or deployed fleets.
- **Positioning Anchor:** _“Human curiosity has never belonged to a single environment… Our work begins on land.”_
- **Tone Balance:** Confident in scientific direction yet candid about maturity. Prefer measured clarity (_“designed to investigate”_, _“early-stage engineering focus”_, _“intended research area”_) over overstated certainty (_“market-leading”_, _“proven at scale”_, _“deployed globally”_).

---

## 4. Explicitly Banned Copy & UI Patterns

Never introduce the following clichés into INKAA pages, components, or metadata:

### Banned Copy Patterns

1. **Unverified claims:** Fake customer logos, fabricated contracts, invented pilot deployments, unsubstantiated performance percentages, patent claims, or synthetic testimonials.
2. **Hype & empty superlatives:** _“revolutionary”_, _“disruptive”_, _“game-changing”_, _“next-gen”_, _“world-class”_, _“AI-powered magic”_, _“unprecedented”_, or _“autonomous revolution”_.
3. **Invented corporate details:** Fabricated founding years, street addresses, office headcounts, executive biographies, or placeholder email addresses (`info@...`, `hello@...`, `security@...`).
4. **Placeholder leaks:** _“Lorem ipsum”_, _“TBD”_, _“Coming soon”_ fluff without honest operational context, or internal milestone codenames.

### Banned UI & Structural Patterns

1. **Eyebrow / kicker labels stacked above headings:** Do not place small all-caps category tags above `<h1>` or `<h2>` headlines; use clean editorial hierarchy and `type-index` codes (`01`–`05`) solely as structural coordinates where appropriate.
2. **Uniform icon + heading + text card clones:** Avoid repetitive three-column SaaS feature grids with decorative icons. Use asymmetric editorial splits, definition lists (`<dl>`), and purposeful typographic contrast.
3. **Hero metric counters:** No animated stat tickers (`99.9%`, `10x`, `500+`).
4. **Decorative telemetry / HUD clutter:** No fake radar rings, arbitrary coordinate readouts, scanning lines, or sci-fi terminal chrome that pretends to stream live hardware state.
5. **Gradient text or one-sided box accent bars:** Keep typography crisp in solid `#101D2C` or `#F4F2EC` without left-border callout bars or multi-stop text gradients.
