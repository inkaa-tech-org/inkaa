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
        description: 'Five environments. Our work starts on land.',
      },
      {
        label: 'Land',
        href: '/domains/land',
        description: 'We’re starting with how robots move across uneven ground.',
        indexCode: '01',
        status: 'active',
      },
      {
        label: 'Sky',
        href: '/domains/sky',
        description: 'How could a machine adapt when wind and visibility change together?',
        indexCode: '02',
        status: 'horizon',
      },
      {
        label: 'Water',
        href: '/domains/water',
        description: 'What could a machine learn beneath the surface when light fades?',
        indexCode: '03',
        status: 'horizon',
      },
      {
        label: 'Space',
        href: '/domains/space',
        description: 'What happens when a decision cannot wait for a reply from Earth?',
        indexCode: '04',
        status: 'horizon',
      },
      {
        label: 'Underground',
        href: '/domains/underground',
        description: 'How could a robot find its bearings beyond daylight and GPS?',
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
        description: 'How four disciplines come together in a single movement.',
      },
      {
        label: 'Autonomy',
        href: '/technology/autonomy',
        description: 'Choosing when to move, when to wait and when to ask for help.',
      },
      {
        label: 'Robotics',
        href: '/technology/robotics',
        description: 'How a machine’s physical design shapes the way it moves.',
      },
      {
        label: 'Intelligence',
        href: '/technology/intelligence',
        description: 'How a machine pieces together a partial view of its surroundings.',
      },
      {
        label: 'Simulation',
        href: '/technology/simulation',
        description: 'Run the same journey twice. Change one condition.',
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
      'Defence and security come first in our research into ways to protect people working in dangerous places.',
    children: [
      {
        label: 'Defence and Security',
        href: '/applications/defence-and-security',
        description: 'Our first priority is reducing the risks people face in dangerous places.',
      },
      {
        label: 'Industrial Logistics',
        href: '/applications/industrial-logistics',
        description: 'Moving materials where factory floors give way to uneven ground.',
      },
      {
        label: 'Infrastructure',
        href: '/applications/infrastructure',
        description: 'Looking closely at places people find difficult to reach.',
      },
      {
        label: 'Emergency Response',
        href: '/applications/emergency-response',
        description: 'Helping responders understand unfamiliar ground after a disaster.',
      },
      {
        label: 'Applications Overview',
        href: '/applications',
        description: 'Explore the work that motivates our research.',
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
        description: 'Who we are and why we’re starting on land.',
      },
      {
        label: 'Our Story',
        href: '/company/our-story',
        description: 'The word behind INKAA and the shape of the Horizon mark.',
      },
      {
        label: 'Principles',
        href: '/company/principles',
        description: 'The decisions people must keep in their hands.',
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
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms and Conditions', href: '/terms' },
      { label: 'Accessibility', href: '/accessibility' },
      { label: 'Website Security', href: '/security' },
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
