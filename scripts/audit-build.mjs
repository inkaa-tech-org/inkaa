import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const REPORTS_DIR = path.join(ROOT_DIR, 'reports');
const ALLOWLIST_PATH = path.join(__dirname, 'public-asset-allowlist.json');

const EXPECTED_HTTP_200_ROUTES = [
  '/',
  '/domains',
  '/domains/land',
  '/domains/sky',
  '/domains/water',
  '/domains/space',
  '/domains/underground',
  '/technology',
  '/technology/autonomy',
  '/technology/robotics',
  '/technology/intelligence',
  '/technology/simulation',
  '/research',
  '/applications',
  '/applications/industrial-logistics',
  '/applications/infrastructure',
  '/applications/emergency-response',
  '/applications/defence-and-security',
  '/company',
  '/company/our-story',
  '/company/principles',
  '/insights',
  '/contact',
  '/privacy',
  '/terms',
  '/accessibility',
  '/security',
];

const ALL_EXPECTED_HTML_ROUTES = [...EXPECTED_HTTP_200_ROUTES, '/404'];

const FORBIDDEN_UNPUBLISHED_PREFIXES = ['/careers', '/newsroom', '/press', '/partners', '/rss.xml'];

const FORBIDDEN_EXTENSIONS = new Set(['.map', '.eps', '.md', '.log', '.ts', '.tsx']);
const TEXT_SCAN_EXTENSIONS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.css',
  '.json',
  '.xml',
  '.svg',
  '.webmanifest',
  '.txt',
]);

const SVG_METADATA_PATTERNS = [
  /<metadata[\s>]/i,
  /Adobe\s+Illustrator/i,
  /xmlns:inkscape=/i,
  /xmlns:sodipodi=/i,
  /xmlns:dc=/i,
  /xmlns:cc=/i,
  /xmlns:rdf=/i,
  /\b(?:Inkscape|Figma|Sketch|CorelDRAW)\b/i,
];

const LOCAL_PATH_PATTERNS = [
  /\/Users\/[a-zA-Z0-9._-]+/,
  /\/home\/[a-zA-Z0-9._-]+/,
  /[A-Za-z]:\\\\Users\\\\/,
  /inkaa_tech/i,
];

const EMAIL_PATTERN = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}\b/g;
const URL_PATTERN = /https?:\/\/[^\s"'`<>()\\]+/g;

const APPROVED_DOMAINS = new Set(['inkaa.tech', 'www.w3.org', 'schema.org', 'purl.org']);

const siteOrigin = (() => {
  try {
    const raw = process.env.PUBLIC_SITE_URL?.trim();
    return raw ? new URL(raw).hostname : null;
  } catch {
    return null;
  }
})();
if (siteOrigin) {
  APPROVED_DOMAINS.add(siteOrigin);
}

const contactOrigin = (() => {
  try {
    const raw = process.env.PUBLIC_CONTACT_ENDPOINT?.trim();
    return raw ? new URL(raw).hostname : null;
  } catch {
    return null;
  }
})();
if (contactOrigin) {
  APPROVED_DOMAINS.add(contactOrigin);
}

const turnstileEnabled = Boolean(process.env.PUBLIC_TURNSTILE_SITE_KEY?.trim());
if (turnstileEnabled) {
  APPROVED_DOMAINS.add('challenges.cloudflare.com');
}

/**
 * Recursively collect all files inside a directory as POSIX web paths (leading slash).
 * @param {string} baseDir
 * @param {string} [currentDir]
 * @returns {Promise<string[]>}
 */
async function walkFiles(baseDir, currentDir = baseDir) {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isSymbolicLink()) {
      throw new Error(`Unexpected symlink in dist: ${fullPath}`);
    }
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(baseDir, fullPath)));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
      files.push(`/${rel}`);
    }
  }
  return files.sort();
}

/**
 * Normalize an HTML file web path to its canonical clean route.
 * @param {string} webPath
 * @returns {string | null}
 */
function htmlFileToRoute(webPath) {
  if (!webPath.endsWith('.html')) {
    return null;
  }
  if (webPath === '/index.html') {
    return '/';
  }
  if (webPath.endsWith('/index.html')) {
    return webPath.slice(0, -'/index.html'.length);
  }
  return webPath.slice(0, -'.html'.length);
}

// WebP stores metadata as optional RIFF chunks, with a pad byte for odd sizes.
function inspectWebp(bytes) {
  if (
    bytes.length < 20 ||
    bytes.toString('ascii', 0, 4) !== 'RIFF' ||
    bytes.toString('ascii', 8, 12) !== 'WEBP' ||
    bytes.readUInt32LE(4) + 8 !== bytes.length
  )
    return 'Invalid WebP header';
  let image = false;
  for (let offset = 12; offset < bytes.length;) {
    if (offset + 8 > bytes.length) return 'Truncated WebP header';
    const code = bytes.toString('ascii', offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    offset += 8 + size + (size % 2);
    if (offset > bytes.length) return 'Truncated WebP chunk';
    if (['XMP ', 'EXIF', 'ICCP'].includes(code)) return 'Unexpected WebP metadata ' + code;
    if (code === 'VP8 ' || code === 'VP8L') image = true;
  }
  return image ? null : 'Missing WebP image';
}

/**
 * Check whether an external URL is permitted in the given file context.
 * @param {string} rawUrl
 * @param {string} webPath
 * @returns {boolean}
 */
function isApprovedUrl(rawUrl, webPath) {
  const isVendorJsBundle =
    webPath.startsWith('/assets/') && (webPath.endsWith('.js') || webPath.endsWith('.mjs'));
  const isSitemapXml = /^\/sitemap(?:-\d+|-index)?\.xml$/.test(webPath);

  const cleaned = rawUrl.replace(/[.,;:!?]+$/, '');

  // Zod's bundled IPv6 URL validator contains template-literal syntax like `http://[${e}]`
  if (isVendorJsBundle && /^https?:\/\/\[\$\{[a-zA-Z0-9_$.]+\}\]$/.test(cleaned)) {
    return true;
  }

  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    return false;
  }

  if (APPROVED_DOMAINS.has(parsed.hostname)) {
    return true;
  }

  // Standard XML namespace URIs emitted by the sitemap generator
  if (isSitemapXml) {
    if (parsed.hostname === 'www.sitemaps.org' && parsed.pathname.startsWith('/schemas/sitemap/')) {
      return true;
    }
    if (parsed.hostname === 'www.google.com' && parsed.pathname.startsWith('/schemas/sitemap-')) {
      return true;
    }
  }

  // Minified React/GSAP/Zod runtime bundles inside /assets/*.js embed standard runtime/schema URLs
  if (isVendorJsBundle) {
    if (
      parsed.hostname === 'react.dev' ||
      parsed.hostname === 'gsap.com' ||
      parsed.hostname === 'json-schema.org'
    ) {
      return true;
    }
  }

  return false;
}

async function runAudit() {
  try {
    await fs.access(DIST_DIR);
  } catch {
    console.error(`dist/ directory not found at ${DIST_DIR}. Run "pnpm build" before auditing.`);
    process.exit(1);
  }

  const allowlistRaw = await fs.readFile(ALLOWLIST_PATH, 'utf8');
  const allowlistJson = JSON.parse(allowlistRaw);
  const allowedPublicFiles = new Set(allowlistJson.allowedPublicFiles);

  const distFiles = await walkFiles(DIST_DIR);
  const findings = [];
  const warnings = [];
  const discoveredRoutes = new Set();
  const seenPublicFiles = new Set();

  for (const webPath of distFiles) {
    const fileName = path.posix.basename(webPath);
    const ext = path.posix.extname(webPath).toLowerCase();
    const absPath = path.join(DIST_DIR, webPath.slice(1));

    // 1. Forbidden file names, directories, and extensions
    if (fileName === '.DS_Store' || webPath.startsWith('/reports/')) {
      findings.push(`Forbidden artifact in dist: ${webPath}`);
      continue;
    }
    if (FORBIDDEN_EXTENSIONS.has(ext)) {
      findings.push(`Forbidden file extension (${ext}) in dist: ${webPath}`);
      continue;
    }
    if (ext === '.txt' && webPath !== '/robots.txt' && webPath !== '/llms.txt') {
      findings.push(`Unexpected .txt file in dist: ${webPath}`);
      continue;
    }

    // 2. Unpublished route leak check
    for (const prefix of FORBIDDEN_UNPUBLISHED_PREFIXES) {
      if (
        webPath === prefix ||
        webPath.startsWith(`${prefix}/`) ||
        webPath.startsWith(`${prefix}.`)
      ) {
        findings.push(`Unpublished route leaked into dist: ${webPath}`);
      }
    }
    if (webPath.startsWith('/insights/') && webPath !== '/insights/index.html') {
      findings.push(`Unpublished insight draft leaked into dist: ${webPath}`);
    }

    // 3. Path classification & allowlist verification
    const route = htmlFileToRoute(webPath);
    if (route !== null) {
      discoveredRoutes.add(route);
      if (!ALL_EXPECTED_HTML_ROUTES.includes(route)) {
        findings.push(`Unexpected HTML route in dist: ${route} (${webPath})`);
      }
    } else if (webPath.startsWith('/assets/')) {
      if (!['.css', '.js', '.mjs'].includes(ext)) {
        findings.push(`Unexpected asset type inside /assets/: ${webPath}`);
      }
    } else if (/^\/sitemap(?:-\d+|-index)?\.xml$/.test(webPath)) {
      // Valid generated sitemap XML
    } else if (allowedPublicFiles.has(webPath)) {
      seenPublicFiles.add(webPath);
    } else {
      findings.push(`Non-allowlisted file in dist: ${webPath}`);
    }

    // 4. Verify WebP structure and reject unexpected raster formats.
    if (ext === '.webp') {
      const issue = inspectWebp(await fs.readFile(absPath));
      if (issue) findings.push(issue + ' in ' + webPath);
    } else if (['.png', '.jpeg', '.jpg', '.gif', '.ico', '.avif'].includes(ext)) {
      findings.push('Use WebP or SVG for ' + webPath);
    }

    // 5. Text / SVG / HTML / JS / CSS content checks
    if (TEXT_SCAN_EXTENSIONS.has(ext)) {
      const text = await fs.readFile(absPath, 'utf8');

      if (/sourceMappingURL\s*=|sourceURL\s*=/i.test(text)) {
        findings.push(`Source map directive found in ${webPath}`);
      }

      for (const pattern of LOCAL_PATH_PATTERNS) {
        const match = text.match(pattern);
        if (match) {
          findings.push(`Local path/workspace string "${match[0]}" leaked in ${webPath}`);
        }
      }

      const emailMatches = text.match(EMAIL_PATTERN) ?? [];
      for (const email of emailMatches) {
        // The public contact address is approved only in rendered pages.
        if (ext === '.html' && email === 'hi@inkaa.tech') continue;
        // Ignore GSAP's upstream banner email if preserved inside a /assets/*.js legal comment
        const isUpstreamGsapBanner =
          webPath.startsWith('/assets/') &&
          ext === '.js' &&
          email.toLowerCase() === 'jack@greensock.com';
        if (!isUpstreamGsapBanner) {
          findings.push(`Email address "${email}" found in ${webPath}`);
        } else {
          warnings.push(`Upstream GSAP legal banner email present in ${webPath} (${email})`);
        }
      }

      // Ignore only Tailwind's exact build license banner, never CSS references.
      const source =
        ext === '.css'
          ? text.replace(
              /^\/\*! tailwindcss v[\d.]+ \| MIT License \| https:\/\/tailwindcss.com \*\//,
              ''
            )
          : text;
      const urlMatches = source.match(URL_PATTERN) ?? [];
      for (const candidateUrl of urlMatches) {
        if (!isApprovedUrl(candidateUrl, webPath)) {
          findings.push(`Unapproved external URL "${candidateUrl}" found in ${webPath}`);
        }
      }

      // SVG generator/metadata check (both .svg files and inline <svg> inside .html)
      if (ext === '.svg' || (ext === '.html' && text.includes('<svg'))) {
        for (const svgPattern of SVG_METADATA_PATTERNS) {
          if (svgPattern.test(text)) {
            findings.push(`Forbidden SVG editor/metadata signature (${svgPattern}) in ${webPath}`);
          }
        }
      }

      // HTML-specific checks: developer comments and CSP meta hygiene
      if (ext === '.html') {
        const isStory = route === '/company/our-story';
        if (
          /[\u0c00-\u0c7f]/u.test(text) !== isStory ||
          /[\u0c00-\u0c7f]/u.test(text.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '')
        )
          findings.push('Unexpected Telugu placement in ' + webPath);
        const commentMatches = text.match(/<!--[\s\S]*?-->/g) ?? [];
        for (const comment of commentMatches) {
          const inner = comment.slice(4, -3).trim();
          if (inner) {
            findings.push(`Developer HTML comment found in ${webPath}: ${comment.slice(0, 80)}`);
          }
        }

        const metaCspMatch = text.match(
          /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*content=["']([^"']*)["']/i
        );
        if (!metaCspMatch) {
          findings.push(`Missing <meta http-equiv="Content-Security-Policy"> in ${webPath}`);
        } else {
          const cspValue = (metaCspMatch[1] ?? '').replaceAll('&#x27;', "'");
          if (/'unsafe-inline'|'unsafe-eval'/.test(cspValue)) {
            findings.push(`Weak CSP ('unsafe-inline' or 'unsafe-eval') in ${webPath}`);
          }
          if (/frame-ancestors|upgrade-insecure-requests/i.test(cspValue)) {
            findings.push(
              `Invalid <meta> CSP directive (frame-ancestors or upgrade-insecure-requests) in ${webPath}`
            );
          }
        }

        // Verify zero inline executable <script> tags (only external src= or type="application/ld+json" permitted)
        const scriptTagMatches = text.match(/<script\b[^>]*>/gi) ?? [];
        for (const tag of scriptTagMatches) {
          const hasSrc = /\bsrc\s*=/i.test(tag);
          const isJsonLd = /\btype\s*=\s*["']application\/ld\+json["']/i.test(tag);
          if (!hasSrc && !isJsonLd) {
            findings.push(
              `Inline executable <script> violates strict script-src 'self' CSP in ${webPath}: ${tag.slice(0, 80)}`
            );
          }
        }
      }

      // Sitemap exclusion verification
      if (ext === '.xml' && webPath.startsWith('/sitemap')) {
        for (const forbidden of ['/404', '/careers', '/newsroom', '/press', '/partners']) {
          if (text.includes(forbidden)) {
            findings.push(`Forbidden route "${forbidden}" included in ${webPath}`);
          }
        }
      }
    }
  }

  // 6. Completeness checks: ensure all 28 HTML routes & allowlisted public files are present
  for (const expectedRoute of ALL_EXPECTED_HTML_ROUTES) {
    if (!discoveredRoutes.has(expectedRoute)) {
      findings.push(`Missing expected built HTML route: ${expectedRoute}`);
    }
  }

  for (const expectedAsset of allowedPublicFiles) {
    if (!seenPublicFiles.has(expectedAsset)) {
      findings.push(`Missing allowlisted public asset in dist: ${expectedAsset}`);
    }
  }

  if (!distFiles.includes('/sitemap-index.xml')) {
    findings.push('Missing /sitemap-index.xml in dist');
  }

  // 7. Write internal security & confidentiality report outside dist/ and public/
  await fs.mkdir(REPORTS_DIR, { recursive: true });
  const statusLabel = findings.length === 0 ? 'PASS' : 'FAIL';
  const reportLines = [
    '# Security & Confidentiality Build Audit Report',
    '',
    `- **Status:** ${statusLabel}`,
    `- **Audited Directory:** \`dist/\``,
    `- **Total Files Scanned:** ${distFiles.length}`,
    `- **Expected HTML Routes:** ${ALL_EXPECTED_HTML_ROUTES.length} (discovered: ${discoveredRoutes.size})`,
    `- **Allowlisted Public Files:** ${allowedPublicFiles.size} (present: ${seenPublicFiles.size})`,
    `- **Findings:** ${findings.length}`,
    `- **Informational Warnings:** ${warnings.length}`,
    '',
    '## Checks Executed',
    '',
    '1. Absence of `.map`, `.eps`, `.md`, `.log`, `.DS_Store`, unexpected `.txt`, and `reports/` in `dist/`',
    '2. Exact allowlist matching against `scripts/public-asset-allowlist.json`, `/assets/*`, `/sitemap*.xml`, and the 28 canonical HTML routes',
    '3. Exclusion of `/careers`, `/newsroom`, `/press`, `/partners`, `/rss.xml`, `/404` from sitemaps, and unpublished `/insights/*` drafts',
    '4. Zero `sourceMappingURL=`, `sourceURL=`, local paths, unexpected emails, or unapproved external URLs across all text assets',
    '5. WebP files have valid image chunks and no embedded metadata and zero SVG editor/XMP metadata',
    '6. Strict `<meta http-equiv="Content-Security-Policy">` hygiene and zero developer HTML comments',
    '',
    '## Findings',
    '',
    ...(findings.length === 0
      ? ['- None. All confidentiality and security checks passed.']
      : findings.map((f) => `- **FAIL:** ${f}`)),
    '',
    '## Warnings',
    '',
    ...(warnings.length === 0 ? ['- None.'] : warnings.map((w) => `- ${w}`)),
    '',
  ];

  const reportPath = path.join(REPORTS_DIR, 'security-confidentiality-report.md');
  await fs.writeFile(reportPath, reportLines.join('\n'), 'utf8');

  console.log(
    `Build audit ${statusLabel}: ${distFiles.length} files scanned, ${findings.length} findings, ${warnings.length} warnings.`
  );
  console.log(`Report written to ${path.relative(ROOT_DIR, reportPath)}`);

  if (findings.length > 0) {
    for (const finding of findings) {
      console.error(`  - ${finding}`);
    }
    process.exit(1);
  }
}

await runAudit();
