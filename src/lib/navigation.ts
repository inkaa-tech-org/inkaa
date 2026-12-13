export interface NavChildItem {
  label: string;
  href: string;
  description: string;
  indexCode?: string;
  status?: 'active' | 'horizon';
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  summary?: string;
  children?: readonly NavChildItem[];
}

export interface FooterColumn {
  heading: string;
  links: readonly { label: string; href: string }[];
}

export interface BreadcrumbItem {
  label: string;
  href: string;
}

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'domains',
    label: 'Domains',
    href: '/domains',
    summary:
      'Five physical environments explored through one shared intelligence—starting with active terrestrial work on land.',
    children: [
      {
        label: 'Domains Overview',
        href: '/domains',
        description: 'How our terrestrial foundation informs long-horizon expansion.',
      },
      {
        label: 'Land',
        href: '/domains/land',
        description: 'Active engineering focus: unstructured terrain, mobility, and perception.',
        indexCode: '01',
        status: 'active',
      },
      {
        label: 'Sky',
        href: '/domains/sky',
        description: 'Long-term aerial autonomy and persistent atmospheric coordination.',
        indexCode: '02',
        status: 'horizon',
      },
      {
        label: 'Water',
        href: '/domains/water',
        description: 'Long-term maritime surface and subsurface operational resilience.',
        indexCode: '03',
        status: 'horizon',
      },
      {
        label: 'Space',
        href: '/domains/space',
        description: 'Long-term orbital and remote autonomy under extreme latency.',
        indexCode: '04',
        status: 'horizon',
      },
      {
        label: 'Underground',
        href: '/domains/underground',
        description: 'Long-term subterranean navigation in GPS- and comms-denied spaces.',
        indexCode: '05',
        status: 'horizon',
      },
    ],
  },
  {
    id: 'technology',
    label: 'Technology',
    href: '/technology',
    summary:
      'Four interlocking disciplines engineered as one coherent stack from physical actuation to verified simulation.',
    children: [
      {
        label: 'Systems Architecture',
        href: '/technology',
        description:
          'How autonomy, embodiment, intelligence, and simulation reinforce one another.',
      },
      {
        label: 'Autonomy',
        href: '/technology/autonomy',
        description: 'Bounded decision-making under uncertainty and degraded communications.',
      },
      {
        label: 'Robotics',
        href: '/technology/robotics',
        description: 'Physical embodiment, mechanical resilience, and field maintainability.',
      },
      {
        label: 'Intelligence',
        href: '/technology/intelligence',
        description: 'Spatial reasoning, multi-modal perception, and grounded world models.',
      },
      {
        label: 'Simulation',
        href: '/technology/simulation',
        description: 'High-discipline digital verification preceding physical deployment.',
      },
    ],
  },
  {
    id: 'research',
    label: 'Research',
    href: '/research',
  },
  {
    id: 'applications',
    label: 'Applications',
    href: '/applications',
    summary:
      'Intended public-purpose problem areas guiding our early-stage research and engineering priorities.',
    children: [
      {
        label: 'Applications Overview',
        href: '/applications',
        description: 'Problem spaces shaped by safety, utility, and human stewardship.',
      },
      {
        label: 'Industrial Logistics',
        href: '/applications/industrial-logistics',
        description: 'Autonomous material movement across unstructured industrial environments.',
      },
      {
        label: 'Infrastructure',
        href: '/applications/infrastructure',
        description: 'Inspection and maintenance support for critical civil systems.',
      },
      {
        label: 'Emergency Response',
        href: '/applications/emergency-response',
        description: 'Hazardous-environment assistance that keeps responders out of harm’s way.',
      },
      {
        label: 'Defence and Security',
        href: '/applications/defence-and-security',
        description: 'Protective situational awareness and human-shielding capabilities.',
      },
    ],
  },
  {
    id: 'company',
    label: 'Company',
    href: '/company',
    summary:
      'An early-stage deep-technology organisation built around scientific rigour and long-horizon patience.',
    children: [
      {
        label: 'Company Overview',
        href: '/company',
        description: 'Our identity, early-stage posture, and long-horizon outlook.',
      },
      {
        label: 'Our Story',
        href: '/company/our-story',
        description: 'The origin of our name, the Horizon mark and why we start on land.',
      },
      {
        label: 'Principles',
        href: '/company/principles',
        description: 'Engineering responsibility, public honesty, and human accountability.',
      },
    ],
  },
  {
    id: 'insights',
    label: 'Insights',
    href: '/insights',
  },
];

export const CONTACT_NAV_ITEM = {
  id: 'contact',
  label: 'Contact',
  href: '/contact',
} as const;

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    heading: 'Domains',
    links: [
      { label: 'Domains Overview', href: '/domains' },
      { label: '01 Land (Active Focus)', href: '/domains/land' },
      { label: '02 Sky', href: '/domains/sky' },
      { label: '03 Water', href: '/domains/water' },
      { label: '04 Space', href: '/domains/space' },
      { label: '05 Underground', href: '/domains/underground' },
    ],
  },
  {
    heading: 'Technology & Research',
    links: [
      { label: 'Systems Architecture', href: '/technology' },
      { label: 'Autonomy', href: '/technology/autonomy' },
      { label: 'Robotics', href: '/technology/robotics' },
      { label: 'Intelligence', href: '/technology/intelligence' },
      { label: 'Simulation', href: '/technology/simulation' },
      { label: 'Research Methodology', href: '/research' },
    ],
  },
  {
    heading: 'Applications & Company',
    links: [
      { label: 'Applications', href: '/applications' },
      { label: 'Company', href: '/company' },
      { label: 'Our Story', href: '/company/our-story' },
      { label: 'Principles', href: '/company/principles' },
      { label: 'Insights', href: '/insights' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    heading: 'Legal & Trust',
    links: [
      { label: 'Privacy Notice', href: '/privacy' },
      { label: 'Terms of Use', href: '/terms' },
      { label: 'Accessibility', href: '/accessibility' },
      { label: 'Security Posture', href: '/security' },
    ],
  },
];

export function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') {
    return '/';
  }
  return pathname.replace(/\/+$/, '') || '/';
}

export function isNavPathActive(currentPath: string, targetHref: string): boolean {
  const current = normalizePath(currentPath);
  const target = normalizePath(targetHref);
  if (target === '/') {
    return current === '/';
  }
  return current === target || current.startsWith(`${target}/`);
}
