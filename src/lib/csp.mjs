/**
 * Shared Content Security Policy and HTTP security header builder.
 * Consumed by Document.tsx (<meta> CSP), scripts/prepare-assets.mjs (public/_headers),
 * and scripts/preview-server.mjs (local HTTP headers).
 */

const CLOUDFLARE_TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com';

/**
 * Extract a clean origin (scheme + host + optional port) from a candidate URL.
 * Returns null for empty, relative, or invalid URLs.
 * @param {string | undefined} rawUrl
 * @returns {string | null}
 */
export function resolveAllowedOrigin(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Build a strict Content-Security-Policy header string.
 * @param {{
 *   isMeta?: boolean;
 *   isLocalHttp?: boolean;
 *   contactEndpoint?: string;
 *   turnstileKey?: string;
 * }} [options]
 * @returns {string}
 */
export function buildCspHeader(options = {}) {
  const { isMeta = false, isLocalHttp = false, contactEndpoint = '', turnstileKey = '' } = options;

  const hasTurnstile = Boolean(turnstileKey && turnstileKey.trim().length > 0);
  const contactOrigin = resolveAllowedOrigin(contactEndpoint);

  const scriptSrc = ["'self'"];
  if (hasTurnstile) {
    scriptSrc.push(CLOUDFLARE_TURNSTILE_ORIGIN);
  }

  const connectSrc = ["'self'"];
  const formAction = ["'self'"];
  if (contactOrigin) {
    connectSrc.push(contactOrigin);
    formAction.push(contactOrigin);
  }

  const frameSrc = hasTurnstile ? [CLOUDFLARE_TURNSTILE_ORIGIN] : ["'none'"];

  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    `connect-src ${connectSrc.join(' ')}`,
    `form-action ${formAction.join(' ')}`,
    `frame-src ${frameSrc.join(' ')}`,
  ];

  if (!isMeta) {
    directives.push("frame-ancestors 'none'");
  }

  if (!isMeta && !isLocalHttp) {
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}

/**
 * Build the complete HTTP security headers map for static hosting and preview server.
 * @param {{
 *   isLocalHttp?: boolean;
 *   contactEndpoint?: string;
 *   turnstileKey?: string;
 * }} [options]
 * @returns {Record<string, string>}
 */
export function buildSecurityHeaders(options = {}) {
  return {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy':
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Content-Security-Policy': buildCspHeader({
      ...options,
      isMeta: false,
    }),
  };
}

/**
 * Format Cloudflare Pages / Netlify compatible `public/_headers` file contents.
 * @param {{
 *   contactEndpoint?: string;
 *   turnstileKey?: string;
 * }} [options]
 * @returns {string}
 */
export function buildHeadersFileContent(options = {}) {
  const headers = buildSecurityHeaders({
    ...options,
    isLocalHttp: false,
  });

  const rootLines = ['/*'];
  for (const [name, value] of Object.entries(headers)) {
    rootLines.push(`  ${name}: ${value}`);
  }

  return [
    ...rootLines,
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/fonts/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/scenes/*',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
    '',
  ].join('\n');
}
