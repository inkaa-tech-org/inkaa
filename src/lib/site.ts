export type SurfacePolarity = 'light' | 'dark';

export type OgCardKey =
  | 'default'
  | 'domains'
  | 'autonomy'
  | 'robotics'
  | 'intelligence'
  | 'simulation'
  | 'defence-and-security'
  | 'industrial-logistics'
  | 'infrastructure'
  | 'emergency-response'
  | 'technology'
  | 'research'
  | 'applications'
  | 'company'
  | 'insights'
  | 'contact';

export const SITE_CONFIG = {
  name: 'INKAA',
  legalName: 'INKAA TECHNOLOGIES PVT LTD',
  email: 'hi@inkaa.tech',
  tagline: 'Beyond the horizon.',
  secondaryTagline: 'Beyond human limits.',
  summary:
    'An early-stage robotics and autonomy company focused on defence and security, starting on land.',
  defaultTitle: 'INKAA — Beyond the horizon.',
  defaultDescription:
    'INKAA develops robotics and autonomous systems for defence and security. Our early research starts on land and spans five physical environments.',
  locale: 'en_IN',
  language: 'en',
  themeColor: '#101D2C',
  backgroundColor: '#F4F2EC',
} as const;

export const OG_IMAGE_META: Record<OgCardKey, { path: string; alt: string }> = {
  autonomy: { path: '/og/autonomy.webp', alt: 'INKAA Autonomy — When should a robot stop?' },
  robotics: { path: '/og/robotics.webp', alt: 'INKAA Robotics — Where rubber meets rock.' },
  intelligence: {
    path: '/og/intelligence.webp',
    alt: 'INKAA Intelligence — Recognising the limits of a machine’s view.',
  },
  simulation: {
    path: '/og/simulation.webp',
    alt: 'INKAA Simulation — Same path. Different conditions.',
  },
  'defence-and-security': {
    path: '/og/defence-and-security.webp',
    alt: 'INKAA Defence and Security — Who takes the first step?',
  },
  'industrial-logistics': {
    path: '/og/industrial-logistics.webp',
    alt: 'INKAA Industrial Logistics — Beyond the factory floor.',
  },
  infrastructure: {
    path: '/og/infrastructure.webp',
    alt: 'INKAA Infrastructure — Under the span.',
  },
  'emergency-response': {
    path: '/og/emergency-response.webp',
    alt: 'INKAA Emergency Response — The first minutes after a storm.',
  },
  default: {
    path: '/og/default.webp',
    alt: 'INKAA — Beyond the horizon. Robotics, autonomy, and intelligent systems, beginning on land.',
  },
  domains: {
    path: '/og/domains.webp',
    alt: 'INKAA Domains — Five domains. One intelligence. Land, Sky, Water, Space, and Underground.',
  },
  technology: {
    path: '/og/technology.webp',
    alt: 'INKAA Technology — Unified Systems Architecture across Autonomy, Robotics, Intelligence, and Simulation.',
  },
  research: {
    path: '/og/research.webp',
    alt: 'INKAA Research — Simulation-first verification before physical deployment.',
  },
  applications: {
    path: '/og/applications.webp',
    alt: 'INKAA Applications — Defence and security, industrial logistics, infrastructure and emergency response.',
  },
  company: {
    path: '/og/company.webp',
    alt: 'INKAA Company — An early-stage deep-technology organisation built for long-horizon work.',
  },
  insights: {
    path: '/og/insights.webp',
    alt: 'INKAA Insights — Technical perspectives published only after verification and review.',
  },
  contact: {
    path: '/og/contact.webp',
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
