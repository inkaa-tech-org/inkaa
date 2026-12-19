import { buildCspHeader } from '../../lib/csp.mjs';
import { buildSchemaGraph, type JsonLdNode } from '../../lib/schema';
import {
  OG_IMAGE_META,
  type OgCardKey,
  resolveCanonicalUrl,
  resolveOgImageUrl,
  SITE_CONFIG,
} from '../../lib/site';

export interface Props {
  title: string;
  description: string;
  canonicalPath?: string;
  ogKey?: OgCardKey;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  schemas?: readonly JsonLdNode[];
  publishedTime?: string;
  modifiedTime?: string;
}

export function SeoHead({
  title,
  description,
  canonicalPath = '/',
  ogKey = 'default',
  ogType = 'website',
  noindex = false,
  schemas = [],
  publishedTime,
  modifiedTime,
}: Props) {
  const canonicalUrl = resolveCanonicalUrl(canonicalPath);
  const ogImageUrl = resolveOgImageUrl(ogKey);
  const ogImageAlt = OG_IMAGE_META[ogKey].alt;
  const isDev = import.meta.env.DEV;
  const cspContent = isDev
    ? null
    : buildCspHeader({
        isMeta: true,
        isLocalHttp: true,
        contactEndpoint: import.meta.env.PUBLIC_CONTACT_ENDPOINT,
        turnstileKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY,
      });

  const schemaGraph = schemas.length > 0 ? JSON.stringify(buildSchemaGraph(schemas)) : null;
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
      {cspContent && <meta httpEquiv="Content-Security-Policy" content={cspContent} />}
      <title>{title}</title>
      <meta name="description" content={description} />
      {canonicalPath === '/' && (
        <meta name="facebook-domain-verification" content="v6hvkdk2wfo1c7933l2zfzxwckgaha" />
      )}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      {!noindex && <link rel="canonical" href={canonicalUrl} />}
      <meta name="theme-color" content={SITE_CONFIG.themeColor} />

      <link
        rel="icon"
        href="/favicon-dark.svg"
        type="image/svg+xml"
        media="(prefers-color-scheme: light)"
      />
      <link
        rel="icon"
        href="/favicon-light.svg"
        type="image/svg+xml"
        media="(prefers-color-scheme: dark)"
      />
      <link rel="apple-touch-icon" href="/apple-touch-icon.webp" />
      <link rel="manifest" href="/site.webmanifest" />

      <link
        rel="preload"
        href="/fonts/instrument-sans-latin.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      {canonicalPath === '/' && (
        <link
          rel="preload"
          href="/fonts/newsreader-latin-italic.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      )}

      <meta property="og:site_name" content={SITE_CONFIG.name} />
      <meta property="og:locale" content={SITE_CONFIG.locale} />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImageUrl} />
      <meta property="og:image:type" content="image/webp" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={ogImageAlt} />
      {ogType === 'article' && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {ogType === 'article' && modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImageUrl} />
      <meta name="twitter:image:alt" content={ogImageAlt} />

      {schemaGraph && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaGraph.replace(/</g, '\\u003c') }}
        />
      )}
    </>
  );
}
