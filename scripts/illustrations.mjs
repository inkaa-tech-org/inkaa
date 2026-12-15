// Original illustrative scenes, drawn at build time. Nothing here runs in the browser.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const ink = '#101D2C',
  ivory = '#F4F2EC';
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const pathD = (d, fill = ink, a = 1) => `<path d="${d}" fill="${fill}" opacity="${a}"/>`;
const line = (d, w = 1, a = 1, c = ivory) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}" stroke-linejoin="round" stroke-linecap="round"/>`;
const disk = (x, y, r, c = ivory, a = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${a}"/>`;
const metal = 'url(#metal)',
  light = 'url(#light)',
  shade = 'url(#shade)';
const defs = `<defs>
  <linearGradient id="metal" x2=".18" y2="1">
    <stop stop-color="${ivory}"/><stop offset=".18" stop-color="${ivory}" stop-opacity=".64"/><stop offset=".22" stop-color="${ivory}" stop-opacity=".32"/><stop offset=".7" stop-color="${ink}"/><stop offset="1" stop-color="${ivory}" stop-opacity=".33"/>
  </linearGradient>
  <radialGradient id="shade" cx=".32" cy=".12" r=".94"><stop stop-color="${ivory}"/><stop offset=".41" stop-color="${ivory}" stop-opacity=".27"/><stop offset=".82" stop-color="${ink}"/><stop offset="1" stop-color="${ink}" stop-opacity=".88"/></radialGradient>
  <radialGradient id="light"><stop stop-color="${ivory}"/><stop offset=".17" stop-color="${ivory}" stop-opacity=".56"/><stop offset="1" stop-color="${ivory}" stop-opacity="0"/></radialGradient>
  <linearGradient id="depth" x2="0" y2="1"><stop stop-color="${ink}" stop-opacity=".12"/><stop offset=".4" stop-color="${ink}" stop-opacity="0"/><stop offset="1" stop-color="${ink}" stop-opacity=".74"/></linearGradient>
</defs>`;

function ridge(rand, y, height, rough = 12) {
  const curve = Array.from(
    { length: 301 },
    (_, i) =>
      y +
      height * (0.5 * Math.sin(i / 28 + y) + 0.3 * Math.sin(i / 11) + 0.1 * Math.cos(i / 4)) +
      rough * rand()
  );
  return 'M' + curve.map((v, i) => i * 4 + ' ' + v.toFixed(1)).join('L');
}
function sky(rand, x = 770, y = 260, r = 86) {
  return (
    disk(x, y, 930, light, 0.94) +
    disk(x, y, 320, light, 0.89) +
    disk(x, y, r) +
    repeat(5, (i) =>
      pathD(ridge(rand, y + 40 + i * 57, 100 + i * 7, 12) + 'V675H0Z', ink, 0.35 + i * 0.14)
    )
  );
}
function horizon(rand, x, y, r, setting) {
  const halo = disk(x, y, 930, light, 0.92) + disk(x, y, 320, light, 0.78) + disk(x, y, r);
  if (setting === 'hills')
    return (
      halo +
      repeat(6, (i) =>
        pathD(
          'M0 ' +
            (300 + i * 55) +
            ' Q300 ' +
            (115 + i * 107) +
            ' 600 ' +
            (335 + i * 46) +
            ' T1200 ' +
            (327 + i * 55) +
            ' V675H0Z',
          ink,
          0.3 + i * 0.12
        )
      )
    );
  const city =
    setting === 'city'
      ? repeat(3, (j) =>
          repeat(32, (i) => {
            const h = rand() * 200 + j * 63 + 160;
            return pathD('M' + i * 39 + ' ' + h + 'h39V675h-39Z', ink, 0.21 + j * 0.15);
          })
        )
      : pathD(ridge(rand, 365, 51) + 'V675H0Z', ink, 0.3);
  const waves =
    pathD('M0 501H1200V675H0Z', ink, 0.75) +
    repeat(250, () => {
      const px = rand() * 1200,
        py = 501 + rand() * 174;
      return line(
        `M${px} ${py}h${rand() * 62}`,
        rand() * 2,
        0.28 * Math.exp(-Math.abs(px - x) / 160) + 0.04
      );
    });
  return halo + city + waves;
}
function pier(x, y, s = 1) {
  return (
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    pathD('M-14 508L-7 0H7L14 508H-14M46 508L37 8H50L64 508Z') +
    repeat(5, (i) => line(`M-4 ${i * 95 + 16}l48 0`, 12, 1, ink)) +
    line('M-8 5L-14 462', 2, 0.6) +
    disk(0, -2, 4) +
    '</g>'
  );
}
function joint(x, y, r) {
  return (
    disk(x, y, r + 8, ink) +
    disk(x, y, r, metal) +
    disk(x, y, r * 0.9, ink) +
    disk(x, y, r * 0.77, shade) +
    disk(x, y, r * 0.63, ink) +
    repeat(32, (i) =>
      disk(
        x + 0.82 * r * Math.cos((i * Math.PI) / 16),
        y + 0.82 * r * Math.sin((i * Math.PI) / 16),
        i % 4 ? 1.5 : 3.5,
        ivory,
        0.78
      )
    ) +
    disk(x, y, 0.55 * r, metal) +
    disk(x, y, 0.36 * r, ink) +
    disk(x, y, r * 0.3, shade)
  );
}
function arm() {
  return (
    pathD('M428 661L541 492L640 512L708 665Z', metal) +
    line('M552 557L689 203L947 286', 146, 1, ink) +
    line('M552 557L689 203L947 286', 130, 1, metal) +
    line('M508 538L642 195Q652 136 712 154L955 239', 4, 0.85) +
    line('M588 531L678 295M768 268L902 306', 14, 0.85, ink) +
    line('M512 557Q434 433 566 371L629 220Q650 73 793 201L951 257', 12, 1, ink) +
    line('M510 557Q435 433 566 371L629 220Q650 73 793 201L951 257', 2, 0.52) +
    joint(548, 545, 122) +
    joint(689, 203, 93) +
    pathD('M905 275L961 259L1013 371L959 399Z', metal) +
    joint(940, 282, 61) +
    line('M963 384L949 421L973 450M1006 374L1040 390L1033 432', 13, 1, metal) +
    disk(997, 448, 85, light) +
    disk(997, 448, 26)
  );
}
function stack() {
  return repeat(4, (i) => {
    const y = 403 - i * 86;
    return (
      `<g transform="translate(742 ${y})">` +
      pathD('M-318 0L0 -108L318 0V28L0 145L-318 28Z', ink) +
      pathD('M-318 0L0 117L318 0V28L0 145L-318 28Z', metal, 0.76) +
      pathD('M-318 0L0 -108L318 0L0 117Z', shade, 0.8) +
      line('M-318 0L0 -108L318 0L0 117Z', 2, 0.78) +
      repeat(24, (j) => line('M' + (15 + j * 12) + ' ' + (120 - j * 4.45) + 'v9', 3, 0.9)) +
      (i === 3
        ? repeat(
            6,
            (k) =>
              `<g transform="scale(${0.16 + k * 0.12})">${line('M-318 0L0 -108L318 0L0 117Z', 3, 0.68)}</g>`
          ) + disk(0, 0, 83, light)
        : '') +
      '</g>'
    );
  });
}
function mesh() {
  return repeat(55, (j) => {
    const pts = repeat(131, (i) => {
      const z = j * 0.07 + 1,
        u = (i - 65) * 0.1;
      const h =
        95 * Math.cos(u * 1.48 + z) * Math.exp((-u * u) / 17) +
        162 * Math.exp(-((u - 1) ** 2 + (z - 3) ** 2));
      return (
        (i ? 'L' : 'M') + (675 + u * (37 + z * 19)).toFixed(1) + ' ' + (186 + z * 87 - h).toFixed(1)
      );
    });
    return pathD(pts + 'V720H0Z', ink, 0.91) + line(pts, 1.6, 0.94 - j * 0.011);
  });
}
function network() {
  const points = Array.from({ length: 280 }, (_, i) => {
    const z = 1 - (2 * i) / 280,
      r = Math.sqrt(1 - z * z),
      a = i * 2.39996;
    return [754 + r * 268 * Math.cos(a), 321 + z * 262, r * Math.sin(a)];
  });
  return (
    disk(754, 321, 263, ink, 0.72) +
    points
      .map(
        ([x, y, d], i) =>
          points
            .slice(i + 1)
            .map(([u, v, z]) =>
              Math.hypot(u - x, v - y, (d - z) * 268) < 95
                ? line(`M${x} ${y}L${u} ${v}`, 0.94, 0.42 + d * 0.28)
                : ''
            )
            .join('') +
          disk(x, y, 2.8 + 2 * d, ivory, 0.7 + d * 0.22) +
          (i % 16 ? '' : disk(x, y, 22, light))
      )
      .join('')
  );
}
const scenes = {
  technology: () => disk(753, 307, 484, light, 0.62) + stack(),
  autonomy: (r) =>
    sky(r, 653, 196, 63) +
    line('M110 708C711 457 1176 540 733 411S798 367 744 304S652 308 663 276', 18, 0.17) +
    line('M110 708C711 457 1176 540 733 411S798 367 744 304S652 308 663 276', 3) +
    disk(731, 411, 64, light) +
    disk(731, 411, 9),
  robotics: () => disk(811, 327, 681, light, 0.72) + arm(),
  intelligence: () => disk(744, 310, 510, light, 0.52) + network(),
  simulation: () => disk(755, 249, 368, light, 0.57) + disk(755, 249, 121, ivory, 0.8) + mesh(),
  applications: (r) =>
    horizon(r, 751, 204, 115, 'hills') +
    repeat(8, (i) => {
      const x = 210 + i * 145,
        y = 342 + Math.cos(i) * 47,
        s = 0.6 + i * 0.07;
      return (
        `<g transform="translate(${x} ${y}) scale(${s}) rotate(${i * 37})">` +
        repeat(
          3,
          (j) =>
            `<path transform="rotate(${j * 120})" d="M-4 0L-10 -32Q-5 -130 3 -153L6 -18L4 0Z" fill="${ink}"/>`
        ) +
        disk(0, 0, 9, ink) +
        '</g>' +
        pathD(`M${x - 2} ${y}h4l5 249h-14Z`)
      );
    }),
  'defence-and-security': (r) =>
    sky(r, 808, 214, 103) +
    pathD('M0 635L391 412L535 422L787 325L862 326L969 413L1200 490V675H0Z') +
    repeat(3, (i) => {
      const x = 765 + i * 32,
        y = 324 + (i === 0 ? 14 : i * 2);
      return (
        `<g transform="translate(${x} ${y})">` +
        disk(0, -53, 7, ink) +
        pathD('M-7 -47L4 -46L9 -34L5 -19L10 6H4L-2 -15L-7 6H-12L-9 -22L-16 -22L-16 -42Z') +
        line('M4 -40L14 -29L19 -38M19 -40L23 4', 3, 1, ink) +
        '</g>'
      );
    }),
  'industrial-logistics': (r) =>
    horizon(r, 828, 160, 110, 'city') +
    repeat(
      3,
      (i) =>
        `<g transform="translate(${370 + i * 275} ${202 - i * 39}) scale(${0.83 + i * 0.11})">` +
        line('M-52 414L28 107V-20L74 105L131 414M-105 107H255M-60 95H238', 10, 1, ink) +
        line(
          'M-105 107L28 -20L253 107M153 108V194M205 108V194M-33 318L97 218M101 319L-2 212',
          3,
          1,
          ink
        ) +
        pathD('M126 183H235V232H126Z') +
        repeat(13, (j) => line('M' + (130 + j * 8) + ' 186v42', 2, 0.48)) +
        '</g>'
    ) +
    repeat(13, (i) => pathD(`M${i * 96} ${475 + r() * 90}h94v150h-94Z`)),
  infrastructure: (r) =>
    horizon(r, 581, 237, 105, 'river') +
    pier(273, 225, 0.64) +
    pier(791, 73, 1.28) +
    line('M-12 451L1208 362', 36, 1, ink) +
    line('M0 431L1200 344', 3, 0.76) +
    line('M-10 390Q187 373 273 225Q538 537 791 73Q955 291 1220 280', 7, 1, ink) +
    repeat(46, (i) => {
      const x = i * 27,
        t = (x - 273) / 518,
        y =
          x < 273
            ? 390 - 165 * (x / 273) ** 2
            : x < 791
              ? 225 + 624 * t - 776 * t * t
              : 73 + 211 * (1 - ((x - 1220) / 429) ** 2);
      return line(`M${x} ${y}L${x} ${450 - x * 0.074}`, 2, 1, ink);
    }),
  'emergency-response': (r) =>
    horizon(r, 877, 301, 0, 'storm') +
    pathD('M0 675L548 524L713 432L830 427L962 521L1200 582V675Z') +
    pathD('M716 460L746 228H793L823 460Z', metal) +
    pathD('M727 235H810V222H727ZM738 177H801L770 138Z') +
    line('M742 180V220M795 180V220M769 138V107', 6, 1, ink) +
    pathD('M768 190L0 83V330L768 207Z', ivory, 0.4) +
    disk(768, 199, 116, light) +
    disk(768, 199, 16) +
    repeat(165, () => line(`M${r() * 1200} ${r() * 675}l-14 31`, 1, 0.26)),
  domains: () =>
    disk(746, 245, 304, light, 0.82) +
    disk(744, 240, 95) +
    repeat(
      6,
      (i) =>
        `<ellipse cx="650" cy="${1150 - i * 25}" rx="1260" ry="793" fill="${ink}" stroke="${ivory}" stroke-width="${i + 1}" stroke-opacity="${0.95 - i * 0.15}"/>`
    ),
  company: (r) =>
    horizon(r, 680, 163, 84, 'city') +
    repeat(21, (i) => pathD(`M${i * 62} 590v-${124 + 120 * r()}h58V590Z`, ink, 0.85)),
  'our-story': () =>
    disk(779, 278, 515, light, 0.62) +
    repeat(
      28,
      (i) =>
        pathD(
          `M728 278Q600 ${272 - i * 6} 422 ${347 - i * 9}L424 440Q592 ${392 - i * 3} 728 491Q843 ${401 - i * 2} 1048 449L1048 ${341 - i * 8}Q886 ${242 - i * 6} 728 278`,
          shade
        ) +
        line(
          `M422 ${347 - i * 9}Q600 ${272 - i * 6} 728 278Q886 ${242 - i * 6} 1048 ${341 - i * 8}`,
          1.5,
          0.65
        )
    ),
  principles: () =>
    disk(773, 282, 511, light, 0.65) +
    pathD('M550 604L747 350L944 604Z', metal) +
    line('M363 319L1131 381', 18, 1, metal) +
    disk(561, 247, 79, shade) +
    pathD('M884 212L1037 224L1025 366L872 354Z', metal),
};
export async function illustrations(root) {
  const files = [];
  for (const [id, draw] of Object.entries(scenes)) {
    let seed = 2617;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">${defs}
  <rect width="1200" height="675" fill="${ink}"/>
  ${draw(rand)}
  <rect width="1200" height="675" fill="url(#depth)"/>
  </svg>`;
    for (const [suffix, width] of [
      ['-sm', 768],
      ['', 1600],
    ]) {
      const name = '/scenes/' + id + suffix + '.webp';
      const image = await sharp(Buffer.from(svg), { density: 144 })
        .resize(width)
        .webp({ quality: 87, effort: 4 })
        .toBuffer();
      await writeFile(path.join(root, name), image);
      files.push([name, image.length]);
    }
  }
  return files;
}
