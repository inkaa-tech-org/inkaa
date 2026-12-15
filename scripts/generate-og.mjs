import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OG_DIR = path.join(ROOT_DIR, 'public', 'og');

// Exact Horizon flare & horizontal wordmark paths from logos/logos/horizontal/ivory/inkaa-horizontal-ivory.svg
const HORIZONTAL_MARK_PATHS = [
  'M155.38400000000001 85.4C152.57600000000002 52.352000000000004 124.82 26.0 90.80000000000001 26.0C55.00880000000001 26.0 26.0 55.00880000000001 26.0 90.80000000000001C26.0 126.59120000000001 55.00880000000001 155.60000000000002 90.80000000000001 155.60000000000002C124.82 155.60000000000002 152.57600000000002 129.248 155.38400000000001 96.2C132.92000000000002 97.28 121.04000000000002 105.92 115.63999999999999 128.60000000000002C111.32 104.84 100.52000000000001 96.2 47.599999999999994 90.80000000000001C100.52000000000001 85.4 111.32 76.76 115.63999999999999 53.0C121.04000000000002 75.68 132.92000000000002 84.32000000000001 155.38400000000001 85.4Z',
  'M188.655 76.37150000000001H204.687V140.4985H188.655V76.37150000000001ZM186.38400000000001 54.59550000000001Q186.38400000000001 50.72050000000001 189.25600000000003 47.84850000000001Q192.12900000000002 44.97650000000001 196.537 44.97650000000001Q200.94600000000003 44.97650000000001 203.95200000000003 47.71450000000001Q206.95800000000003 50.453500000000005 206.95800000000003 54.59550000000001Q206.95800000000003 58.73650000000001 203.95200000000003 61.47550000000001Q200.94600000000003 64.2145 196.537 64.2145Q192.12900000000002 64.2145 189.25600000000003 61.34150000000001Q186.38400000000001 58.46950000000001 186.38400000000001 54.59550000000001Z',
  'M215.95800000000003 76.37150000000001H231.188V86.6585H231.45500000000004Q233.59300000000002 81.8495 238.87 78.17550000000001Q244.147 74.50150000000001 251.36200000000002 74.50150000000001Q257.641 74.50150000000001 262.11600000000004 76.7055Q266.59200000000004 78.90950000000001 269.464 82.51750000000001Q272.336 86.12450000000001 273.672 90.80050000000001Q275.00800000000004 95.4765 275.00800000000004 100.41950000000001V140.4985H258.97700000000003V104.9615Q258.97700000000003 102.1555 258.576 99.0835Q258.175 96.01050000000001 256.839 93.53850000000001Q255.50300000000004 91.06750000000001 253.16500000000002 89.4645Q250.827 87.8605 246.95300000000003 87.8605Q243.07800000000003 87.8605 240.27300000000002 89.39750000000001Q237.46700000000004 90.93350000000001 235.664 93.33850000000001Q233.86 95.74350000000001 232.925 98.88250000000001Q231.99 102.02250000000001 231.99 105.22850000000001V140.4985H215.95800000000003V76.37150000000001Z',
  'M283.00800000000004 39.49850000000001H299.04V103.3585H299.44100000000003L323.75600000000003 76.37150000000001H344.33000000000004L316.541 105.36250000000001L346.067 140.4985H324.824L299.44100000000003 107.63350000000001H299.04V140.4985H283.00800000000004V39.49850000000001Z',
  'M394.421 132.3495H394.02000000000004Q391.615 136.6245 386.272 139.3625Q380.928 142.10150000000002 374.11400000000003 142.10150000000002Q370.24 142.10150000000002 366.031 141.0995Q361.82300000000004 140.0975 358.283 137.7595Q354.742 135.4215 352.40500000000003 131.61450000000002Q350.067 127.8065 350.067 122.19550000000001Q350.067 114.98150000000001 354.141 110.7065Q358.216 106.43150000000001 364.629 104.15950000000001Q371.041 101.88850000000001 378.857 101.15350000000001Q386.672 100.41950000000001 394.154 100.41950000000001V98.8155Q394.154 92.8045 389.812 89.93150000000001Q385.47 87.05950000000001 379.458 87.05950000000001Q374.38100000000003 87.05950000000001 369.70500000000004 89.1965Q365.03000000000003 91.3345 361.957 94.40750000000001L353.67400000000004 84.65450000000001Q359.151 79.5775 366.29900000000004 77.0395Q373.446 74.50150000000001 380.79400000000004 74.50150000000001Q389.344 74.50150000000001 394.889 76.9055Q400.433 79.3105 403.639 83.1855Q406.846 87.05950000000001 408.115 91.86850000000001Q409.384 96.67850000000001 409.384 101.48750000000001V140.4985H394.421V132.3495ZM394.154 111.24050000000001H390.547Q386.672 111.24050000000001 382.397 111.5745Q378.122 111.9085 374.515 113.04450000000001Q370.908 114.1795 368.50300000000004 116.2505Q366.098 118.3215 366.098 121.92850000000001Q366.098 124.1995 367.1 125.7355Q368.10200000000003 127.27250000000001 369.70500000000004 128.2075Q371.309 129.1425 373.313 129.5435Q375.317 129.9445 377.321 129.9445Q385.60400000000004 129.9445 389.879 125.53550000000001Q394.154 121.1265 394.154 113.51150000000001V111.24050000000001Z',
  'M460.738 132.3495H460.338Q457.933 136.6245 452.589 139.3625Q447.245 142.10150000000002 440.432 142.10150000000002Q436.557 142.10150000000002 432.349 141.0995Q428.141 140.0975 424.6 137.7595Q421.06 135.4215 418.72200000000004 131.61450000000002Q416.384 127.8065 416.384 122.19550000000001Q416.384 114.98150000000001 420.459 110.7065Q424.533 106.43150000000001 430.946 104.15950000000001Q437.35900000000004 101.88850000000001 445.17400000000004 101.15350000000001Q452.99 100.41950000000001 460.471 100.41950000000001V98.8155Q460.471 92.8045 456.129 89.93150000000001Q451.78700000000003 87.05950000000001 445.776 87.05950000000001Q440.699 87.05950000000001 436.023 89.1965Q431.34700000000004 91.3345 428.274 94.40750000000001L419.99100000000004 84.65450000000001Q425.469 79.5775 432.61600000000004 77.0395Q439.764 74.50150000000001 447.112 74.50150000000001Q455.66200000000003 74.50150000000001 461.206 76.9055Q466.75 79.3105 469.957 83.1855Q473.163 87.05950000000001 474.432 91.86850000000001Q475.701 96.67850000000001 475.701 101.48750000000001V140.4985H460.738V132.3495ZM460.471 111.24050000000001H456.86400000000003Q452.99 111.24050000000001 448.71500000000003 111.5745Q444.44 111.9085 440.832 113.04450000000001Q437.225 114.1795 434.821 116.2505Q432.416 118.3215 432.416 121.92850000000001Q432.416 124.1995 433.418 125.7355Q434.42 127.27250000000001 436.023 128.2075Q437.62600000000003 129.1425 439.63 129.5435Q441.634 129.9445 443.63800000000003 129.9445Q451.921 129.9445 456.196 125.53550000000001Q460.471 121.1265 460.471 113.51150000000001V111.24050000000001Z',
];

const FLARE_ICON_PATH =
  'M145.38400000000001 75.4C142.57600000000002 42.352000000000004 114.82 16.0 80.80000000000001 16.0C45.00880000000001 16.0 16.0 45.00880000000001 16.0 80.80000000000001C16.0 116.59120000000001 45.00880000000001 145.60000000000002 80.80000000000001 145.60000000000002C114.82 145.60000000000002 142.57600000000002 119.24799999999999 145.38400000000001 86.2C122.92000000000002 87.28 111.04000000000002 95.92 105.63999999999999 118.60000000000002C101.32 94.84 90.52000000000001 86.2 37.599999999999994 80.80000000000001C90.52000000000001 75.4 101.32 66.76 105.63999999999999 43.0C111.04000000000002 65.68 122.92000000000002 74.32000000000001 145.38400000000001 75.4Z';

const OG_CARDS = [
  {
    file: 'autonomy.webp',
    surface: 'dark',
    title: 'Autonomy',
    subtitle: 'When should a robot stop?',
    indexCode: '02 / TECHNOLOGY',
  },
  {
    file: 'robotics.webp',
    surface: 'dark',
    title: 'Robotics',
    subtitle: 'Where rubber meets rock.',
    indexCode: '02 / TECHNOLOGY',
  },
  {
    file: 'intelligence.webp',
    surface: 'dark',
    title: 'Intelligence',
    subtitle: 'Recognising the limits of a machine’s view.',
    indexCode: '02 / TECHNOLOGY',
  },
  {
    file: 'simulation.webp',
    surface: 'dark',
    title: 'Simulation',
    subtitle: 'Same path. Different conditions.',
    indexCode: '02 / TECHNOLOGY',
  },
  {
    file: 'defence-and-security.webp',
    surface: 'dark',
    title: 'Defence and Security',
    subtitle: 'Who takes the first step?',
    indexCode: '04 / APPLICATIONS',
  },
  {
    file: 'industrial-logistics.webp',
    surface: 'dark',
    title: 'Industrial Logistics',
    subtitle: 'Beyond the factory floor.',
    indexCode: '04 / APPLICATIONS',
  },
  {
    file: 'infrastructure.webp',
    surface: 'dark',
    title: 'Infrastructure',
    subtitle: 'Under the span.',
    indexCode: '04 / APPLICATIONS',
  },
  {
    file: 'emergency-response.webp',
    surface: 'dark',
    title: 'Emergency Response',
    subtitle: 'The first minutes after a storm.',
    indexCode: '04 / APPLICATIONS',
  },
  {
    file: 'default.webp',
    surface: 'dark',
    title: 'Beyond the horizon.',
    subtitle: 'Robotics, autonomy, and intelligent systems, beginning on land.',
    indexCode: '00 / INKAA',
  },
  {
    file: 'domains.webp',
    surface: 'dark',
    title: 'Five domains. One intelligence.',
    subtitle: 'Land, Sky, Water, Space, and Underground—starting with land.',
    indexCode: '01 / DOMAINS',
  },
  {
    file: 'technology.webp',
    surface: 'dark',
    title: 'Technology',
    subtitle: 'Four disciplines. One movement.',
    indexCode: '02 / TECHNOLOGY',
  },
  {
    file: 'research.webp',
    surface: 'light',
    title: 'Research & Rigour',
    subtitle: 'Simulation-first verification before physical deployment.',
    indexCode: '03 / RESEARCH',
  },
  {
    file: 'applications.webp',
    surface: 'dark',
    title: 'Applications',
    subtitle: 'Defence and security come first.',
    indexCode: '04 / APPLICATIONS',
  },
  {
    file: 'company.webp',
    surface: 'light',
    title: 'Looking Beyond Limits',
    subtitle: 'An early-stage deep-technology organisation built for long-horizon work.',
    indexCode: '05 / COMPANY',
  },
  {
    file: 'insights.webp',
    surface: 'light',
    title: 'Editorial & Research Notes',
    subtitle: 'Technical perspectives published only after verification and review.',
    indexCode: '06 / INSIGHTS',
  },
  {
    file: 'contact.webp',
    surface: 'light',
    title: 'Start a Conversation',
    subtitle: 'General, partnership, media, and engineering enquiries.',
    indexCode: '07 / CONTACT',
  },
];

function escapeXml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function buildOgSvg(card) {
  const isDark = card.surface === 'dark';
  const bg = isDark ? '#101D2C' : '#F4F2EC';
  const fg = isDark ? '#F4F2EC' : '#101D2C';
  const horizonOpacity = isDark ? '0.09' : '0.08';
  const ruleOpacity = isDark ? '0.20' : '0.18';
  const mutedOpacity = isDark ? '0.74' : '0.78';

  const markPaths = HORIZONTAL_MARK_PATHS.map((d) => `<path d="${d}" />`).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <clipPath id="horizon-band">
      <rect x="0" y="169" width="1200" height="360" />
    </clipPath>
  </defs>
  <rect width="1200" height="630" fill="${bg}" />
  <g clip-path="url(#horizon-band)">
    <g transform="translate(868 125) scale(3.1)" fill="${fg}" fill-opacity="${horizonOpacity}">
      <path d="${FLARE_ICON_PATH}" />
    </g>
  </g>
  <line x1="84" y1="168" x2="1116" y2="168" stroke="${fg}" stroke-opacity="${ruleOpacity}" stroke-width="1" />
  <line x1="84" y1="530" x2="1116" y2="530" stroke="${fg}" stroke-opacity="${ruleOpacity}" stroke-width="1" />
  <g transform="translate(72 60) scale(0.45)" fill="${fg}">
    ${markPaths}
  </g>
  <text x="1116" y="109" text-anchor="end" fill="${fg}" fill-opacity="${mutedOpacity}" font-family="IBM Plex Mono" font-size="18" font-weight="500" letter-spacing="2.2">${escapeXml(card.indexCode)}</text>
  <text x="84" y="344" fill="${fg}" font-family="Instrument Sans" font-size="54" font-weight="500" letter-spacing="-1.4">${escapeXml(card.title)}</text>
  <text x="84" y="406" fill="${fg}" fill-opacity="${mutedOpacity}" font-family="Newsreader 16pt, Newsreader" font-size="30" font-weight="400">${escapeXml(card.subtitle)}</text>
  <text x="84" y="576" fill="${fg}" fill-opacity="${mutedOpacity}" font-family="IBM Plex Mono" font-size="16" font-weight="500" letter-spacing="1.4">BEYOND HUMAN LIMITS — STARTING WITH LAND</text>
</svg>`;
}

export async function generateOgImages() {
  await fs.mkdir(OG_DIR, { recursive: true });

  const allChars = Array.from(
    new Set(
      OG_CARDS.flatMap((c) => [c.title, c.subtitle, c.indexCode])
        .concat(['BEYOND HUMAN LIMITS — STARTING WITH LAND'])
        .join('')
        .split('')
    )
  ).join('');

  const [instrWoff2, serifWoff2, monoWoff2] = await Promise.all([
    fs.readFile(
      path.join(
        ROOT_DIR,
        'node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2'
      )
    ),
    fs.readFile(
      path.join(
        ROOT_DIR,
        'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2'
      )
    ),
    fs.readFile(
      path.join(
        ROOT_DIR,
        'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2'
      )
    ),
  ]);

  const [instrTtf, serifTtf, monoTtf] = await Promise.all([
    subsetFont(instrWoff2, allChars, { targetFormat: 'truetype' }),
    subsetFont(serifWoff2, allChars, { targetFormat: 'truetype' }),
    subsetFont(monoWoff2, allChars, { targetFormat: 'truetype' }),
  ]);

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'inkaa-og-fonts-'));
  const results = [];

  try {
    const instrPath = path.join(tempDir, 'InstrumentSans.ttf');
    const serifPath = path.join(tempDir, 'Newsreader.ttf');
    const monoPath = path.join(tempDir, 'IBMPlexMono.ttf');

    await Promise.all([
      fs.writeFile(instrPath, instrTtf),
      fs.writeFile(serifPath, serifTtf),
      fs.writeFile(monoPath, monoTtf),
    ]);

    for (const card of OG_CARDS) {
      const svg = buildOgSvg(card);
      const resvg = new Resvg(svg, {
        fitTo: { mode: 'width', value: 1200 },
        font: {
          fontFiles: [instrPath, serifPath, monoPath],
          loadSystemFonts: false,
          defaultFontFamily: 'Instrument Sans',
        },
      });
      const canvas = sharp(resvg.render().asPng());
      if (/^(02|04) /.test(card.indexCode)) {
        const panel = await sharp(path.join(OG_DIR, '../scenes', card.file))
          .resize(488, 360, { position: 'right' })
          .png()
          .toBuffer();
        canvas.composite([{ input: panel, left: 712, top: 169 }]);
      }
      const image = await canvas.webp({ quality: 94, smartSubsample: true }).toBuffer();
      const destPath = path.join(OG_DIR, card.file);
      await fs.rm(destPath.replace(/\.webp$/, '.png'), { force: true });
      await fs.writeFile(destPath, image);
      results.push([`/og/${card.file}`, image.length]);
    }
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }

  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const results = await generateOgImages();
  for (const [ogPath, bytes] of results) {
    console.log(`${ogPath.padEnd(42)} ${String(bytes).padStart(8)} bytes`);
  }
}
