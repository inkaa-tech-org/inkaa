import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSecurityHeaders } from '../src/lib/csp.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DIST_DIR = path.resolve(__dirname, '..', 'dist');

const MIME_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'application/javascript; charset=utf-8'],
  ['.mjs', 'application/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'],
  ['.xml', 'application/xml; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.ico', 'image/x-icon'],
  ['.woff2', 'font/woff2'],
  ['.webp', 'image/webp'],
  ['.wasm', 'application/wasm'],
]);

/**
 * Resolve a URL pathname strictly inside distDir without directory traversal.
 * @param {string} distDir
 * @param {string} rawPathname
 * @returns {Promise<{ filePath: string; status: number } | null>}
 */
async function resolveTargetFile(distDir, rawPathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    return null;
  }

  const normalizedPosix = path.posix.normalize(decoded);
  if (normalizedPosix.includes('\0')) {
    return null;
  }

  const cleanRel = normalizedPosix.replace(/^\/+/, '');
  const isWithinDist = (candidate) => {
    const resolved = path.resolve(distDir, candidate);
    return resolved === distDir || resolved.startsWith(`${distDir}${path.sep}`);
  };

  const tryRegularFile = async (relCandidate) => {
    if (!isWithinDist(relCandidate)) {
      return null;
    }
    const fullPath = path.resolve(distDir, relCandidate);
    try {
      const stat = await fs.stat(fullPath);
      if (stat.isFile()) {
        return fullPath;
      }
    } catch {
      return null;
    }
    return null;
  };

  // Explicit /404 or /404.html requests must return HTTP 404
  if (cleanRel === '404' || cleanRel === '404.html' || cleanRel === '404/') {
    const errPage = (await tryRegularFile('404.html')) ?? (await tryRegularFile('404/index.html'));
    return errPage ? { filePath: errPage, status: 404 } : null;
  }

  if (cleanRel === '' || cleanRel === '.') {
    const home = await tryRegularFile('index.html');
    return home ? { filePath: home, status: 200 } : null;
  }

  // Exact file match (e.g. /assets/*, /fonts/*, /robots.txt, /sitemap-index.xml)
  const trimmedRel = cleanRel.replace(/\/+$/, '');
  const exact = await tryRegularFile(trimmedRel);
  if (exact) {
    return { filePath: exact, status: 200 };
  }

  // Clean static HTML resolution
  const candidates = [`${trimmedRel}.html`, path.posix.join(trimmedRel, 'index.html')];
  for (const candidate of candidates) {
    const found = await tryRegularFile(candidate);
    if (found) {
      return { filePath: found, status: 200 };
    }
  }

  // Fallback to 404 page with HTTP 404 status
  const errPage = (await tryRegularFile('404.html')) ?? (await tryRegularFile('404/index.html'));
  return errPage ? { filePath: errPage, status: 404 } : null;
}

/**
 * Create and start the static preview HTTP server with production security headers.
 * @param {{
 *   distDir?: string;
 *   host?: string;
 *   port?: number;
 *   contactEndpoint?: string;
 *   turnstileKey?: string;
 * }} [options]
 */
export async function startPreviewServer(options = {}) {
  const distDir = path.resolve(options.distDir ?? DEFAULT_DIST_DIR);
  const host = options.host ?? process.env.PREVIEW_HOST ?? '127.0.0.1';
  const port = Number(options.port ?? process.env.PREVIEW_PORT ?? process.env.PORT ?? 4321);
  const contactEndpoint = options.contactEndpoint ?? process.env.PUBLIC_CONTACT_ENDPOINT ?? '';
  const turnstileKey = options.turnstileKey ?? process.env.PUBLIC_TURNSTILE_SITE_KEY ?? '';

  const securityHeaders = buildSecurityHeaders({
    isLocalHttp: true,
    contactEndpoint,
    turnstileKey,
  });

  const server = http.createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, {
        ...securityHeaders,
        'Content-Type': 'text/plain; charset=utf-8',
        Allow: 'GET, HEAD',
      });
      res.end('Method Not Allowed');
      return;
    }

    let pathname;
    try {
      const parsed = new URL(req.url ?? '/', `http://${host}:${port}`);
      pathname = parsed.pathname;
    } catch {
      res.writeHead(400, {
        ...securityHeaders,
        'Content-Type': 'text/plain; charset=utf-8',
      });
      res.end('Bad Request');
      return;
    }

    const resolved = await resolveTargetFile(distDir, pathname);
    if (!resolved) {
      res.writeHead(404, {
        ...securityHeaders,
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
      });
      if (method === 'GET') {
        res.end('404 Not Found');
      } else {
        res.end();
      }
      return;
    }

    const ext = path.extname(resolved.filePath).toLowerCase();
    const contentType = MIME_TYPES.get(ext) ?? 'application/octet-stream';
    const isImmutableAsset = pathname.startsWith('/assets/') || pathname.startsWith('/fonts/');
    const cacheControl = isImmutableAsset ? 'public, max-age=31536000, immutable' : 'no-cache';

    const body = await fs.readFile(resolved.filePath);
    res.writeHead(resolved.status, {
      ...securityHeaders,
      'Content-Type': contentType,
      'Content-Length': String(body.length),
      'Cache-Control': cacheControl,
    });

    if (method === 'HEAD') {
      res.end();
      return;
    }
    res.end(body);
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.removeListener('error', reject);
      resolve();
    });
  });

  const address = server.address();
  const actualPort = typeof address === 'object' && address ? address.port : port;
  const baseUrl = `http://${host}:${actualPort}`;

  return {
    server,
    host,
    port: actualPort,
    baseUrl,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await fs.access(DEFAULT_DIST_DIR);
  } catch {
    console.error(
      `Error: Build output directory not found at ${DEFAULT_DIST_DIR}. Run "pnpm build" first.`
    );
    process.exit(1);
  }

  const { loadEnv } = await import('vite');
  Object.assign(process.env, loadEnv('production', process.cwd(), 'PUBLIC_'));
  const instance = await startPreviewServer();
  console.log(`INKAA preview server listening at ${instance.baseUrl}`);

  const shutdown = async () => {
    await instance.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
