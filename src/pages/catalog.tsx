import { Landscape } from '../components/Cinema';
import { descriptions } from '../lib/descriptions';
import type { ReactNode } from 'react';
import { SITE_CONFIG, type OgCardKey } from '../lib/site';
import { domains, technology, applications } from '../lib/collections';
import { Contact } from './Contact';
import { legal } from './Legal';
import { Home, Applications, Technology, DomainSequence } from './Home';
import { Link, Plate } from '../components/Art';

interface Page {
  name: string;
  title: string;
  lead: string;
  category?: OgCardKey;
  body: ReactNode;
}
export const pages: Record<string, Page> = {
  '/': {
    name: 'Home',
    title: SITE_CONFIG.defaultTitle,
    lead: SITE_CONFIG.defaultDescription,
    body: <Home />,
  },
};
function add(
  path: string,
  name: string,
  lead: string,
  content: ReactNode,
  category: OgCardKey = 'default',
  art?: string,
  description = lead,
  title = name + ' — INKAA'
) {
  if (pages[path]) throw new Error('Duplicate page ' + path);
  const parent = '/' + path.split('/')[1];
  const group = pages[parent];
  const scene =
    domains.find((d) => d.path === path)?.slug ??
    (
      {
        '/domains': 'land',
        '/company': 'land',
        '/company/our-story': 'space',
        '/applications': 'sky',
        '/research': 'water',
        '/technology': 'underground',
        '/insights': 'sky',
      } as Record<string, string>
    )[path];
  pages[path] = {
    name,
    title,
    lead: descriptions[path] ?? description,
    category,
    body: (
      <>
        <section
          className={'page-head band' + (scene ? ' panoramic' : '')}
          data-surface="dark"
          data-header-surface="dark"
        >
          {scene && <Landscape kind={scene} priority />}
          <div className={'wrap ' + (art && !scene ? 'two' : '')}>
            <div>
              {path === '/404' ? (
                <div className="label">Error 404</div>
              ) : (
                <nav aria-label="Breadcrumb" className="label">
                  <a href="/">INKAA</a>
                  {group && (
                    <>
                      {' '}
                      / <a href={parent}>{group.name}</a>
                    </>
                  )}{' '}
                  / {name}
                </nav>
              )}
              <h1>{name}</h1>
              <p className="lead">{lead}</p>
            </div>
            {art && !scene && <Plate kind={art} />}
          </div>
        </section>
        <div data-surface="light" data-header-surface="light">
          {content}
        </div>
      </>
    ),
  };
}
function Essays({
  entries,
  href = '/company/principles',
  link = 'Our principles',
}: {
  entries: string[][];
  href?: string;
  link?: string;
}) {
  return (
    <div className="wrap band essays">
      {entries.map(([heading, copy], i) => (
        <section className="split" data-reveal="up" key={heading}>
          <div className="label">0{i + 1} / INKAA</div>
          <div>
            <h2>{heading}</h2>
            <p className="lead">{copy}</p>
          </div>
        </section>
      ))}
      <Link href={href}>{link}</Link>
    </div>
  );
}
add(
  '/domains',
  'Domains',
  'Land is our first engineering focus. Four other environments shape the questions we ask about the future.',
  <div className="wrap band">
    <h2 className="sr-only">Explore environments</h2>
    <DomainSequence />
  </div>,
  'domains'
);
add(
  '/technology',
  'Technology',
  'A robot needs to sense its surroundings, choose a safe action and carry it out. We study those steps together.',
  <div className="wrap band">
    <h2 className="sr-only">Engineering disciplines</h2>
    <Technology />
    <Link href="/research">Research approach</Link>
  </div>,
  'technology'
);
add(
  '/applications',
  'Applications',
  'These are the problems guiding our research. Each is an area of investigation at this early stage.',
  <div className="wrap band">
    <h2 className="sr-only">Research areas</h2>
    <Applications />
    <Link href="/contact">Get in touch</Link>
  </div>,
  'applications'
);
for (const item of [...domains, ...technology, ...applications]) {
  const category =
    'indexCode' in item ? 'domains' : 'focusArea' in item ? 'technology' : 'applications';
  const sections =
    'indexCode' in item
      ? [
          ['The human challenge', item.humanChallenge],
          ['The environment', item.environmentNature],
          ['How machines could help', item.machineUtility],
          ['Long-term direction', item.longTermVision],
          ['Our principles', item.principles],
        ]
      : 'focusArea' in item
        ? [
            ['Engineering focus', item.focusArea],
            ['How we test', item.verificationApproach],
            ['Across environments', item.crossDomainRole],
          ]
        : [
            ['Public purpose', item.publicPurpose],
            [
              'Research questions',
              <ul key="areas">
                {item.intendedResearchAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>,
            ],
            ['Current scope', item.boundaries],
          ];
  const related =
    category === 'domains' ? domains : category === 'technology' ? technology : applications;
  const next = related[item.order % related.length];
  add(
    item.path,
    item.title,
    item.summary,
    <article className="wrap band split reading">
      <aside className="label">
        {'status' in item
          ? item.status === 'active'
            ? 'Active focus'
            : 'Long-term research'
          : category}
      </aside>
      <div>
        <item.Body />
        {sections.map(([heading, content]) => (
          <section key={String(heading)} data-reveal="up">
            <h2>{heading}</h2>
            {typeof content === 'string' ? <p>{content}</p> : content}
          </section>
        ))}
        <Link href={next.path}>Next / {next.title}</Link>
      </div>
    </article>,
    category,
    category === 'domains' ? item.slug : category === 'technology' ? 'systems' : 'research',
    item.seoDescription,
    item.seoTitle + ' — INKAA'
  );
}
add(
  '/company',
  'Company',
  'INKAA is an early-stage engineering organisation developing robotics, autonomy and intelligent systems.',
  <div className="wrap band split">
    <div className="label">Our mission</div>
    <div>
      <h2>
        Keep people <em>in control.</em>
      </h2>
      <p className="lead">
        Some work takes people into dangerous places. We want machines to take on more of the
        physical risk while people decide what matters and when to stop.
      </p>
      <div className="actions">
        <Link href="/company/our-story">Our story</Link>
        <Link href="/company/principles">Our principles</Link>
      </div>
    </div>
  </div>,
  'company',
  'land'
);
add(
  '/company/our-story',
  'Our Story',
  'The word behind INKAA, the shape of our symbol and the reason we begin on land.',
  <div className="wrap band story">
    <section className="two">
      <span className="font-telugu" lang="te">
        ఇంకా
      </span>
      <div>
        <h2>
          One word. <em>More.</em>
        </h2>
        <p className="lead">
          In Telugu, <em>inkaa</em> means “more.” For us, it’s the question that follows each
          experiment. What else could a machine perceive? What more could it do to keep someone out
          of harm’s way?
        </p>
      </div>
    </section>
    <section className="two" data-reveal="up">
      <img
        src="/brand/inkaa-icon-midnight.svg"
        width="210"
        height="210"
        alt="The Horizon mark, a circle with a flare opening through its edge"
      />
      <div>
        <h2>
          The <em>Horizon.</em>
        </h2>
        <p className="lead">
          The circle represents the edge of what we know. The flare breaks through it, giving a new
          idea a direction.
        </p>
      </div>
    </section>
    <section className="two">
      <Plate kind="land" />
      <div>
        <h2>
          Finding <em>ground.</em>
        </h2>
        <p className="lead">
          We begin where a change in slope or a patch of loose soil can challenge a machine’s
          judgement. That’s where we can test our ideas about autonomy against the physical world.
        </p>
        <Link href="/domains/land">Explore land</Link>
      </div>
    </section>
  </div>,
  'company'
);
add(
  '/company/principles',
  'Principles',
  'How we make engineering decisions when conditions are unpredictable.',
  <Essays
    entries={[
      [
        'Start with the terrain',
        'Work from the limits of traction, visibility and power. A design has to account for the world it will meet.',
      ],
      [
        'Make uncertainty visible',
        'When a sensor becomes unreliable, the system should communicate that change and limit what it attempts.',
      ],
      [
        'Keep authority human',
        'Define where a machine may operate, when it must stop and how a person can intervene.',
      ],
    ]}
    href="/research"
    link="Our research"
  />,
  'company',
  'systems'
);
add(
  '/research',
  'Research',
  'We use simulation to find the conditions under which an idea fails before taking it into a physical trial.',
  <Essays
    entries={[
      [
        'Repeat the journey',
        'Start with a recorded scenario. Keep the route fixed and change one condition, such as traction, light or an interrupted signal.',
      ],
      [
        'Understand the failure',
        'Compare what the machine sensed with what happened. Trace a wrong turn back through the decisions and observations that led to it.',
      ],
      [
        'Check the limits',
        'Repeat the original scenario and test unfamiliar variations. Physical trials still need separate evidence and human oversight.',
      ],
    ]}
  />,
  'research',
  'research'
);
add(
  '/insights',
  'Insights',
  'Research notes and engineering perspectives from INKAA.',
  <div className="wrap band">
    <h2>
      Our first notes are <em>in review.</em>
    </h2>
    <Link href="/research">Explore our research</Link>
  </div>,
  'insights'
);
add(
  '/contact',
  'Contact',
  'Talk to us about engineering, research, partnerships or media enquiries.',
  <Contact />,
  'contact'
);
for (const [slug, page] of Object.entries(legal)) add('/' + slug, page.title, page.lead, page.body);
add(
  '/404',
  'Page not found',
  'The page you’re looking for is unavailable.',
  <div className="wrap band">
    <Link href="/" solid>
      Return home
    </Link>
  </div>
);
