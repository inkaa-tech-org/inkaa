export type SurfacePolarity = 'light' | 'dark';

export type OgCardKey =
  | 'default'
  | 'domains'
  | 'technology'
  | 'research'
  | 'applications'
  | 'company'
  | 'insights'
  | 'contact';

export const SITE_CONFIG = {
  name: 'INKAA',
  legalName: 'INKAA',
  tagline: 'Beyond the horizon.',
  secondaryTagline: 'Beyond human limits.',
  summary:
    'An early-stage deep-technology organisation developing robotics, autonomy, and intelligent systems across five domains—starting with land.',
  defaultTitle: 'INKAA — Beyond the horizon.',
  defaultDescription:
    'INKAA is an early-stage deep-technology organisation developing robotics, autonomy, and intelligent systems across five domains, beginning on land.',
  locale: 'en_IN',
  language: 'en',
  themeColor: '#101D2C',
  backgroundColor: '#F4F2EC',
} as const;

export const OG_IMAGE_META: Record<OgCardKey, { path: string; alt: string }> = {
  default: {
    path: '/og/default.png',
    alt: 'INKAA — Beyond the horizon. Robotics, autonomy, and intelligent systems, beginning on land.',
  },
  domains: {
    path: '/og/domains.png',
    alt: 'INKAA Domains — Five domains. One intelligence. Land, Sky, Water, Space, and Underground.',
  },
  technology: {
    path: '/og/technology.png',
    alt: 'INKAA Technology — Unified Systems Architecture across Autonomy, Robotics, Intelligence, and Simulation.',
  },
  research: {
    path: '/og/research.png',
    alt: 'INKAA Research — Simulation-first verification before physical deployment.',
  },
  applications: {
    path: '/og/applications.png',
    alt: 'INKAA Applications — Industrial logistics, infrastructure, emergency response, and defence.',
  },
  company: {
    path: '/og/company.png',
    alt: 'INKAA Company — An early-stage deep-technology organisation built for long-horizon work.',
  },
  insights: {
    path: '/og/insights.png',
    alt: 'INKAA Insights — Technical perspectives published only after verification and review.',
  },
  contact: {
    path: '/og/contact.png',
    alt: 'INKAA Contact — General, partnership, media, and engineering enquiries.',
  },
};

export function getSiteOrigin(siteUrl?: URL): string {
  const configured = import.meta.env.PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (siteUrl) {
    return siteUrl.toString().replace(/\/+$/, '');
  }
  return 'https://inkaa.tech';
}

export function resolveCanonicalUrl(pathname: string, siteUrl?: URL): string {
  const origin = getSiteOrigin(siteUrl);
  if (!pathname || pathname === '/') {
    return `${origin}/`;
  }
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const withoutTrailing = normalized.replace(/\/+$/, '');
  return `${origin}${withoutTrailing}`;
}

export function resolveOgImageUrl(ogKey: OgCardKey, siteUrl?: URL): string {
  const origin = getSiteOrigin(siteUrl);
  return `${origin}${OG_IMAGE_META[ogKey].path}`;
}
