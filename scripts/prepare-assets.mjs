import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import { buildHeadersFileContent } from '../src/lib/csp.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const STRIPPABLE_PNG_CHUNKS = new Set(['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME', 'pHYs']);

/**
 * Strip ancillary metadata chunks from a PNG buffer while preserving image integrity.
 * @param {Buffer} buffer
 * @returns {Buffer}
 */
export function stripPngMetadata(buffer) {
  if (buffer.length < 8 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error('Invalid PNG signature');
  }

  const keptChunks = [PNG_SIGNATURE];
  let offset = 8;

  while (offset < buffer.length) {
    if (offset + 12 > buffer.length) {
      throw new Error('Corrupt PNG chunk header');
    }
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString('ascii');
    const chunkEnd = offset + 12 + length;
    if (chunkEnd > buffer.length) {
      throw new Error(`Truncated PNG chunk: ${type}`);
    }

    if (!STRIPPABLE_PNG_CHUNKS.has(type)) {
      keptChunks.push(buffer.subarray(offset, chunkEnd));
    }

    offset = chunkEnd;
    if (type === 'IEND') {
      break;
    }
  }

  return Buffer.concat(keptChunks);
}

/**
 * Sanitize and validate a brand SVG string: removes XML comments/declarations/metadata
 * while preserving exact viewBox, title, group fills, and path geometry.
 * @param {string} rawSvg
 * @param {string} sourceLabel
 * @returns {string}
 */
function sanitizeBrandSvg(rawSvg, sourceLabel) {
  let svg = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(
      /\s+(?:xmlns:(?:inkscape|sodipodi|dc|cc|rdf)|(?:inkscape|sodipodi):[a-zA-Z0-9_-]+)="[^"]*"/g,
      ''
    )
    .trim();

  if (!svg.startsWith('<svg') || !svg.endsWith('</svg>')) {
    throw new Error(`Invalid SVG root in ${sourceLabel}`);
  }

  // Verify only approved colour hexes exist inside brand SVG
  const hexMatches = svg.match(/#[0-9a-fA-F]{3,8}/g) ?? [];
  for (const hex of hexMatches) {
    const upper = hex.toUpperCase();
    if (upper !== '#101D2C' && upper !== '#F4F2EC') {
      throw new Error(`Disallowed colour ${hex} found in ${sourceLabel}`);
    }
  }

  return `${svg}\n`;
}

async function copyStrippedPng(srcRel, destRel) {
  const srcPath = path.join(ROOT_DIR, srcRel);
  const destPath = path.join(PUBLIC_DIR, destRel);
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  const raw = await fs.readFile(srcPath);
  const stripped = stripPngMetadata(raw);
  await fs.writeFile(destPath, stripped);
  return stripped.length;
}

async function copySanitizedSvg(srcRel, destRel) {
  const srcPath = path.join(ROOT_DIR, srcRel);
  const destPath = path.join(PUBLIC_DIR, destRel);
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  const raw = await fs.readFile(srcPath, 'utf8');
  const sanitized = sanitizeBrandSvg(raw, srcRel);
  await fs.writeFile(destPath, sanitized, 'utf8');
  return Buffer.byteLength(sanitized, 'utf8');
}

async function copyBinary(srcRel, destRel) {
  const srcPath = path.join(ROOT_DIR, srcRel);
  const destPath = path.join(PUBLIC_DIR, destRel);
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  const buf = await fs.readFile(srcPath);
  await fs.writeFile(destPath, buf);
  return buf.length;
}

export async function prepareAssets() {
  const report = [];
  for (const name of ['land', 'sky', 'water', 'space', 'underground']) {
    for (const size of ['', '-sm']) {
      const file = 'scenes/' + name + size + '.webp';
      report.push(['/' + file, await copyBinary(file, file)]);
    }
  }

  // 1. Favicons & App Icons
  report.push(['/favicon.ico', await copyBinary('logos/digital/favicon-dark.ico', 'favicon.ico')]);
  report.push([
    '/favicon-dark.svg',
    await copySanitizedSvg('logos/digital/favicon-dark.svg', 'favicon-dark.svg'),
  ]);
  report.push([
    '/favicon-light.svg',
    await copySanitizedSvg('logos/digital/favicon-light.svg', 'favicon-light.svg'),
  ]);
  report.push([
    '/apple-touch-icon.png',
    await copyStrippedPng('logos/digital/icon-dark-180.png', 'apple-touch-icon.png'),
  ]);
  report.push([
    '/icon-dark-192.png',
    await copyStrippedPng('logos/digital/icon-dark-192.png', 'icon-dark-192.png'),
  ]);
  report.push([
    '/icon-dark-512.png',
    await copyStrippedPng('logos/digital/icon-dark-512.png', 'icon-dark-512.png'),
  ]);
  report.push([
    '/icon-light-192.png',
    await copyStrippedPng('logos/digital/icon-light-192.png', 'icon-light-192.png'),
  ]);
  report.push([
    '/icon-light-512.png',
    await copyStrippedPng('logos/digital/icon-light-512.png', 'icon-light-512.png'),
  ]);

  // 2. Web Manifest
  const manifest = {
    name: 'INKAA',
    short_name: 'INKAA',
    display: 'standalone',
    background_color: '#101D2C',
    theme_color: '#101D2C',
    icons: [
      {
        src: '/icon-dark-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-dark-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
  const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'site.webmanifest'), manifestText, 'utf8');
  report.push(['/site.webmanifest', Buffer.byteLength(manifestText, 'utf8')]);

  // 3. Brand SVG Marks (strictly ivory & midnight)
  const brandSvgs = [
    ['logos/logos/horizontal/ivory/inkaa-horizontal-ivory.svg', 'brand/inkaa-horizontal-ivory.svg'],
    [
      'logos/logos/horizontal/midnight/inkaa-horizontal-midnight.svg',
      'brand/inkaa-horizontal-midnight.svg',
    ],
    ['logos/logos/icon/ivory/inkaa-icon-ivory.svg', 'brand/inkaa-icon-ivory.svg'],
    ['logos/logos/icon/midnight/inkaa-icon-midnight.svg', 'brand/inkaa-icon-midnight.svg'],
    ['logos/logos/stacked/ivory/inkaa-stacked-ivory.svg', 'brand/inkaa-stacked-ivory.svg'],
    ['logos/logos/stacked/midnight/inkaa-stacked-midnight.svg', 'brand/inkaa-stacked-midnight.svg'],
    ['logos/logos/wordmark/ivory/inkaa-wordmark-ivory.svg', 'brand/inkaa-wordmark-ivory.svg'],
    [
      'logos/logos/wordmark/midnight/inkaa-wordmark-midnight.svg',
      'brand/inkaa-wordmark-midnight.svg',
    ],
  ];
  for (const [src, dest] of brandSvgs) {
    report.push([`/${dest}`, await copySanitizedSvg(src, dest)]);
  }

  // 4. Self-Hosted WOFF2 Fonts
  const fontCopies = [
    [
      'node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
      'fonts/instrument-sans-latin.woff2',
    ],
    [
      'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2',
      'fonts/newsreader-latin.woff2',
    ],
    [
      'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-italic.woff2',
      'fonts/newsreader-latin-italic.woff2',
    ],
    [
      'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
      'fonts/ibm-plex-mono-400.woff2',
    ],
    [
      'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2',
      'fonts/ibm-plex-mono-500.woff2',
    ],
  ];
  for (const [src, dest] of fontCopies) {
    report.push([`/${dest}`, await copyBinary(src, dest)]);
  }

  // Subset Noto Sans Telugu strictly to ఇంకా + Telugu shaping joiners
  const teluguSrc = path.join(
    ROOT_DIR,
    'node_modules/@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-400-normal.woff2'
  );
  const teluguRaw = await fs.readFile(teluguSrc);
  const teluguSubset = await subsetFont(teluguRaw, 'ఇంకా\u200C\u200D\u0C4D\u25CC', {
    targetFormat: 'woff2',
  });
  if (teluguSubset.length < 200) {
    throw new Error('Subsetted Telugu WOFF2 appears unexpectedly small/empty');
  }
  const teluguDest = path.join(PUBLIC_DIR, 'fonts/noto-sans-telugu-inkaa.woff2');
  await fs.mkdir(path.dirname(teluguDest), { recursive: true });
  await fs.writeFile(teluguDest, teluguSubset);
  report.push(['/fonts/noto-sans-telugu-inkaa.woff2', teluguSubset.length]);

  // 5. robots.txt & llms.txt
  const siteUrl = (process.env.PUBLIC_SITE_URL?.trim() || 'https://inkaa.tech').replace(/\/+$/, '');
  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap-index.xml\n`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');
  report.push(['/robots.txt', Buffer.byteLength(robotsTxt, 'utf8')]);

  const llmsTxt = [
    '# INKAA',
    '',
    '> INKAA (meaning "more" in Telugu, ఇంకా) is an early-stage deep-technology organisation developing robotics, autonomy, and intelligent systems across five physical domains—beginning on land.',
    '',
    '## Key Facts',
    '',
    '- Tagline: Beyond human limits. / Beyond the horizon.',
    '- Current Engineering Focus: Land (autonomous terrestrial mobility, terrain perception, and resilient field robotics).',
    '- Long-Term Aspirations: Sky, Water, Space, and Underground (research directions; not commercial products).',
    '- Research Approach: Simulation-first falsification before physical trials, with clear human authority and safety limits.',
    '',
    '## Public Pages',
    '',
    `- Home: ${siteUrl}/`,
    `- Domains Overview: ${siteUrl}/domains`,
    `- Land (Active Focus): ${siteUrl}/domains/land`,
    `- Sky (Long-Term Research): ${siteUrl}/domains/sky`,
    `- Water (Long-Term Research): ${siteUrl}/domains/water`,
    `- Space (Long-Term Research): ${siteUrl}/domains/space`,
    `- Underground (Long-Term Research): ${siteUrl}/domains/underground`,
    `- Technology Overview: ${siteUrl}/technology`,
    `- Autonomy: ${siteUrl}/technology/autonomy`,
    `- Robotics: ${siteUrl}/technology/robotics`,
    `- Intelligence: ${siteUrl}/technology/intelligence`,
    `- Simulation: ${siteUrl}/technology/simulation`,
    `- Research: ${siteUrl}/research`,
    `- Applications Overview: ${siteUrl}/applications`,
    `- Industrial Logistics: ${siteUrl}/applications/industrial-logistics`,
    `- Infrastructure: ${siteUrl}/applications/infrastructure`,
    `- Emergency Response: ${siteUrl}/applications/emergency-response`,
    `- Defence and Security: ${siteUrl}/applications/defence-and-security`,
    `- Company: ${siteUrl}/company`,
    `- Our Story: ${siteUrl}/company/our-story`,
    `- Principles: ${siteUrl}/company/principles`,
    `- Insights: ${siteUrl}/insights`,
    `- Contact: ${siteUrl}/contact`,
    `- Privacy: ${siteUrl}/privacy`,
    `- Terms: ${siteUrl}/terms`,
    `- Accessibility: ${siteUrl}/accessibility`,
    `- Security: ${siteUrl}/security`,
    '',
    '## Machine-Readable Endpoints',
    '',
    `- Sitemap Index: ${siteUrl}/sitemap-index.xml`,
    `- Robots Policy: ${siteUrl}/robots.txt`,
    '',
  ].join('\n');
  await fs.writeFile(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf8');
  report.push(['/llms.txt', Buffer.byteLength(llmsTxt, 'utf8')]);

  // 6. _headers (generated from shared CSP builder)
  const headersContent = buildHeadersFileContent({
    contactEndpoint: process.env.PUBLIC_CONTACT_ENDPOINT,
    turnstileKey: process.env.PUBLIC_TURNSTILE_SITE_KEY,
  });
  await fs.writeFile(path.join(PUBLIC_DIR, '_headers'), headersContent, 'utf8');
  report.push(['/_headers', Buffer.byteLength(headersContent, 'utf8')]);

  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = await prepareAssets();
  for (const [assetPath, bytes] of report) {
    console.log(`${assetPath.padEnd(42)} ${String(bytes).padStart(8)} bytes`);
  }
}
