# Content Guidelines & Collections Architecture (`CONTENT-GUIDELINES.md`)

Public collections use the Zod schemas in `src/content.config.ts` and the MDX loader in `src/lib/collections.ts`.

---

## 1. Content Collections Inventory

| Collection     | Directory                        | Schema Fields                                                                                                                                                                                                                             | Publication State                                                                                  |
| -------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `domains`      | `src/content/domains/*.mdx`      | `title`, `slug`, `order` (`1..5`), `indexCode` (`01`–`05`), `status` (`active` \| `horizon`), `summary`, `humanChallenge`, `environmentNature`, `machineUtility`, `longTermVision`, `principles`, `seoTitle`, `seoDescription`, `surface` | Published (`land`, `sky`, `water`, `space`, `underground`)                                         |
| `technology`   | `src/content/technology/*.mdx`   | `title`, `slug`, `order`, `summary`, `focusArea`, `verificationApproach`, `crossDomainRole`, `seoTitle`, `seoDescription`, `surface`                                                                                                      | Published (`autonomy`, `robotics`, `intelligence`, `simulation`)                                   |
| `applications` | `src/content/applications/*.mdx` | `title`, `slug`, `order`, `summary`, `publicPurpose`, `intendedResearchAreas` (`string[]`), `boundaries`, `seoTitle`, `seoDescription`, `surface`                                                                                         | Published (`industrial-logistics`, `infrastructure`, `emergency-response`, `defence-and-security`) |
| `insights`     | `src/content/insights/*.mdx`     | `title`, `description`, `published` (default `false`), `publishedAt?`, `updatedAt?`, `category`, `readingTime`, `author` (default `'INKAA Editorial'`)                                                                                    | Initial 3 drafts strictly `published: false`                                                       |
| `careers`      | `src/content/careers/*.mdx`      | `title`, `department`, `locationMode`, `summary`, `published` (default `false`)                                                                                                                                                           | Unpublished placeholder (`template-role.mdx`)                                                      |
| `newsroom`     | `src/content/newsroom/*.mdx`     | `title`, `summary`, `published` (default `false`), `publishedAt?`, `category`                                                                                                                                                             | Unpublished placeholder (`template-notice.mdx`)                                                    |

---

## 2. Five-Part Domain Framing Structure

Every domain page (`/domains/land`, `/domains/sky`, `/domains/water`, `/domains/space`, `/domains/underground`) uses `src/pages/catalog.tsx` to render the five approved editorial dimensions clearly:

1. **Human Challenge** (`humanChallenge`) — Why people and institutions face risk, limits, or friction in this physical environment.
2. **Nature of the Environment** (`environmentNature`) — Physical constraints (unstructured terrain, weather, pressure, latency, GPS/communications denial).
3. **Utility of Intelligent Machines** (`machineUtility`) — How robotics and bounded autonomy assist and protect human operators.
4. **Long-Term Vision** (`longTermVision`) — Where the shared intelligence architecture aims over the multi-domain horizon.
5. **Principles & Responsibilities** (`principles`) — Safety boundaries, verification discipline, and human accountability.

### Active vs Horizon Distinction

- **`01 LAND` (`status: 'active'`):** Clearly presented as INKAA's current terrestrial engineering foundation.
- **`02 SKY`, `03 WATER`, `04 SPACE`, `05 UNDERGROUND` (`status: 'horizon'`):** Explicitly framed as long-term architectural horizons—never misrepresented as active commercial programmes.

---

## 3. AEO / GEO Self-Contained Summaries

To ensure Answer Engine Optimisation (AEO) and Generative Engine Optimisation (GEO) without keyword stuffing or fabricated citations:

- Every primary Domain, Technology, Research, and Application page opens with a concise, factual summary with page-specific metadata.
- Paragraphs must stand independently: state who INKAA is, what problem domain is under discussion, and what the current stage of work is without relying on preceding marketing hype.
- Never insert speculative statistics, external third-party claims, or SEO keyword lists.

---

## 4. Draft & Unpublished Template Gating

Only domains, technology and applications are included by the build loader. Keep Insights drafts marked unpublished. Their content, careers and newsroom entries and archived templates do not enter the renderer, navigation, sitemap or RSS. Publishing needs a separate review and explicit route registration.
