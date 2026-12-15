import type { BreadcrumbItem } from './navigation';
import {
  getSiteOrigin,
  OG_IMAGE_META,
  type OgCardKey,
  resolveCanonicalUrl,
  SITE_CONFIG,
} from './site';

export type JsonLdNode = Record<string, unknown>;

export function organizationSchema(siteUrl?: URL): JsonLdNode {
  const origin = getSiteOrigin(siteUrl);
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: SITE_CONFIG.name,
    legalName: SITE_CONFIG.legalName,
    email: SITE_CONFIG.email,
    url: `${origin}/`,
    description: SITE_CONFIG.summary,
    logo: {
      '@type': 'ImageObject',
      url: `${origin}/brand/inkaa-horizontal-midnight.svg`,
    },
  };
}

export function websiteSchema(siteUrl?: URL): JsonLdNode {
  const origin = getSiteOrigin(siteUrl);
  return {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: SITE_CONFIG.name,
    url: `${origin}/`,
    description: SITE_CONFIG.defaultDescription,
    inLanguage: SITE_CONFIG.language,
    publisher: {
      '@id': `${origin}/#organization`,
    },
  };
}

export interface WebPageSchemaInput {
  title: string;
  description: string;
  pathname: string;
  siteUrl?: URL;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  ogKey?: OgCardKey;
}

export function webPageSchema({
  title,
  description,
  pathname,
  siteUrl,
  type = 'WebPage',
  ogKey = 'default',
}: WebPageSchemaInput): JsonLdNode {
  const origin = getSiteOrigin(siteUrl);
  const url = resolveCanonicalUrl(pathname, siteUrl);
  return {
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: SITE_CONFIG.language,
    isPartOf: {
      '@id': `${origin}/#website`,
    },
    about: {
      '@id': `${origin}/#organization`,
    },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: `${origin}${OG_IMAGE_META[ogKey].path}`,
    },
  };
}

export function breadcrumbSchema(items: readonly BreadcrumbItem[], siteUrl?: URL): JsonLdNode {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: resolveCanonicalUrl(item.href, siteUrl),
    })),
  };
}

export interface ArticleSchemaInput {
  title: string;
  description: string;
  pathname: string;
  publishedAt: Date;
  updatedAt?: Date;
  author?: string;
  siteUrl?: URL;
}

export function articleSchema({
  title,
  description,
  pathname,
  publishedAt,
  updatedAt,
  author = 'INKAA Editorial',
  siteUrl,
}: ArticleSchemaInput): JsonLdNode {
  const origin = getSiteOrigin(siteUrl);
  const url = resolveCanonicalUrl(pathname, siteUrl);
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: title,
    description,
    url,
    inLanguage: SITE_CONFIG.language,
    datePublished: publishedAt.toISOString(),
    dateModified: (updatedAt ?? publishedAt).toISOString(),
    author: {
      '@type': 'Organization',
      name: author,
      '@id': `${origin}/#organization`,
    },
    publisher: {
      '@id': `${origin}/#organization`,
    },
    mainEntityOfPage: {
      '@id': `${url}#webpage`,
    },
  };
}

export function buildSchemaGraph(nodes: readonly JsonLdNode[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  };
}
