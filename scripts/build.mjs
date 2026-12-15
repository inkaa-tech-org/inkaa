import { build, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

Object.assign(process.env, loadEnv('production', process.cwd(), 'PUBLIC_'));
for (const script of ['prepare-assets', 'generate-og'])
  execFileSync(process.execPath, ['scripts/' + script + '.mjs'], { stdio: 'inherit' });
const common = { configFile: false, envPrefix: 'PUBLIC_', logLevel: 'warn' };
const client = await build({
  ...common,
  plugins: [tailwindcss()],
  build: {
    assetsInlineLimit: 0,
    sourcemap: false,
    cssCodeSplit: false,
    rolldownOptions: {
      input: { main: 'src/scripts/client.ts', contact: 'src/scripts/contact-mount.ts' },
    },
  },
});
const assets = { styles: [], scripts: {} };
for (const file of client.output) {
  if (file.type === 'asset' && file.fileName.endsWith('.css'))
    assets.styles.push('/' + file.fileName);
  if (file.type === 'chunk' && file.isEntry) assets.scripts[file.name] = '/' + file.fileName;
}
await build({
  ...common,
  publicDir: false,
  build: {
    ssr: 'src/render.tsx',
    outDir: '.build',
    emptyOutDir: true,
    rolldownOptions: { output: { entryFileNames: 'render.mjs' } },
  },
});
const { render, paths, origin, renderRelief } = await import('../.build/render.mjs');
await writeFile('dist/terrain-surface.svg', renderRelief());
for (const path of paths) {
  const file = path === '/' ? 'dist/index.html' : 'dist' + path + '.html';
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, render(path, assets));
}
function sitemap(root, tag, urls) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?><' +
    root +
    ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls
      .map(
        (url) =>
          '<' +
          tag +
          '><loc>' +
          new URL(url, origin).href.replaceAll('&', '&amp;') +
          '</loc></' +
          tag +
          '>'
      )
      .join('') +
    '</' +
    root +
    '>'
  );
}
await writeFile('dist/sitemap-index.xml', sitemap('sitemapindex', 'sitemap', ['/sitemap-0.xml']));
await writeFile(
  'dist/sitemap-0.xml',
  sitemap(
    'urlset',
    'url',
    paths.filter((p) => p !== '/404')
  )
);
console.log('Generated ' + paths.length + ' static pages');
