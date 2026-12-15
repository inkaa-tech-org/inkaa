import { Scenery } from './Scenery';
import { Landscape } from './Cinema';
import { Arrow } from './Art';
import { Ridge } from './Defence';

// The action lives on the rendered page, so a missing URL always gets
// the lost-star scene regardless of the pathname the visitor requested.
const scenes: Record<string, [string, string, string, string]> = {
  '/domains': ['space', 'stars', 'compass', 'Spin the compass'],
  '/domains/land': ['land', 'hello', 'leap', 'Kick up dust'],
  '/domains/sky': ['sky', 'joy', 'bank', 'Catch a tailwind'],
  '/domains/water': ['water', 'awe', 'dive', 'Blow bubbles'],
  '/domains/space': ['space', 'stars', 'orbit', 'Float in zero gravity'],
  '/domains/underground': ['underground', 'wink', 'burrow', 'Wake the crystals'],
  '/technology': ['underground', 'think', 'assemble', 'Build a cube'],
  '/technology/autonomy': ['sky', 'wink', 'slalom', 'Weave between the stars'],
  '/technology/robotics': ['land', 'hello', 'robot', 'Do the robot'],
  '/technology/intelligence': ['space', 'think', 'idea', 'Connect the dots'],
  '/technology/simulation': ['water', 'dizzy', 'rewind', 'Rewind time'],
  '/applications': ['land', 'joy', 'fan', 'Unfold the four symbols'],
  '/applications/industrial-logistics': ['underground', 'think', 'stack', 'Stack the crates'],
  '/applications/infrastructure': ['water', 'hello', 'bridge', 'Build a bridge'],
  '/applications/emergency-response': ['sky', 'awe', 'beacon', 'Light a beacon'],
  '/applications/defence-and-security': ['land', 'hello', 'dawn', 'Bring the dawn'],
  '/company': ['land', 'hello', 'bow', 'Say hello'],
  '/company/principles': ['water', 'wink', 'balance', 'Find your balance'],
  '/company/our-story': ['space', 'love', 'bloom', 'Open the Horizon mark'],
  '/research': ['water', 'think', 'test', 'Trace a mountain'],
  '/insights': ['sky', 'wink', 'turn', 'Turn a page'],
  '/privacy': ['underground', 'wink', 'shy', 'Play peekaboo'],
  '/terms': ['land', 'think', 'sign', 'Draw a check mark'],
  '/accessibility': ['sky', 'joy', 'wave', 'Wave hello'],
  '/security': ['space', 'think', 'shell', 'Fold a shield'],
  '/404': ['space', 'dizzy', 'lost', 'Find a star'],
  '/contact': ['sky', 'love', 'post', 'Fly a paper plane'],
};
export function sceneFor(path: string) {
  const [landscape, face, act, cue] = scenes[path];
  return { landscape, face, act, cue };
}
export function Backdrop({ path }: { path: string }) {
  const { landscape, act } = sceneFor(path);
  return (
    <div className="exposure" aria-hidden="true">
      <div className="slow-pan">
        <Landscape kind={landscape} priority />
      </div>
      <div className="light-leak" />
      {act === 'dawn' ? (
        <Ridge />
      ) : (
        !['lost', 'post'].includes(act) && (
          <div className="set-piece">
            <Scenery act={act} />
          </div>
        )
      )}
      <canvas data-weather="" />
    </div>
  );
}
const leads: Record<string, string> = {
  leap: 'Our first focus is land. Here, loose ground and changing weather can turn a short journey into a difficult one.',
  bank: 'In the air, a shift in the wind can change everything. We’re looking ahead to machines that can adapt in flight.',
  dive: 'Below the surface, light fades and currents shift. How might a machine find its way?',
  orbit: 'Far from Earth, a machine may have to decide whether to wait for a reply.',
  burrow: 'Beyond daylight and GPS, a machine would need to build its own picture of the world.',
  slalom: 'We study how a robot can make decisions within limits set by people.',
  robot: 'The contact between a machine and the ground shapes the way it moves.',
  idea: 'How can a machine make sense of a scene when it can only see part of it?',
  rewind: 'We can replay the same journey in different conditions and ask what changed.',
  stack: 'We’re exploring how robots could move materials across uneven industrial sites.',
  bridge: 'We’re studying ways to inspect the places that are hardest for people to reach.',
  beacon:
    'Could a machine help responders understand the ground ahead before anyone steps into danger?',
};
export function Chapter({
  path,
  name,
  group,
  lead,
}: {
  path: string;
  name: string;
  group?: string;
  lead: string;
}) {
  const { act, cue } = sceneFor(path);
  const legal = ['shy', 'sign', 'wave', 'shell'].includes(act);
  const heading = name.split(' ');
  const first = heading.shift()!;
  const defence = act === 'dawn';
  return (
    <section
      className={'page-head panoramic chapter' + (legal ? ' reference' : '')}
      data-surface="dark"
      data-header-surface="dark"
    >
      <Backdrop path={path} />
      <div className="wrap chapter-grid">
        <nav className="label" aria-label="Breadcrumb">
          <a href="/">INKAA</a> /{' '}
          {group && (
            <>
              <a href={'/' + path.split('/')[1]}>{group}</a> /{' '}
            </>
          )}
          {name}
        </nav>
        <h1 className={first.length >= 12 ? 'wide-title' : first.length >= 9 ? 'mid-title' : ''}>
          {first}
          {heading.length > 0 && (
            <>
              {' '}
              <em>{heading.join(' ')}</em>
            </>
          )}
        </h1>
        <div className="character-space" aria-hidden="true">
          <div className="chapter-perch" />
        </div>
        <p className="lead">
          {defence
            ? 'We’re exploring how machines could take on more of the risk in dangerous places while people stay in control.'
            : (leads[act] ?? lead)}
        </p>
        <div className="chapter-base">
          <a href="#chapter-content">
            <Arrow down />
            {defence ? 'The human purpose' : legal ? 'Read the details' : 'Explore ' + name}
          </a>
          <button type="button" className="cue" data-cue="" hidden>
            <i aria-hidden="true" />
            <span className="guide">tara</span> <span className="slash">/</span> <span>{cue}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
export function Lost() {
  return (
    <section className="panoramic page-head lost" data-surface="dark" data-header-surface="dark">
      <Backdrop path="/404" />
      <div className="lost-frame">
        <div className="label">INKAA / 404</div>
        <div className="lost-sky">
          <div className="digits" aria-hidden="true">
            <span>4</span>
            <div className="chapter-perch">
              <span>0</span>
            </div>
            <span>4</span>
          </div>
          <svg
            className="orbit-track"
            aria-hidden="true"
            viewBox="0 0 1000 380"
            fill="none"
            preserveAspectRatio="none"
          >
            {[
              ['wide-orbit', 'M54 266 Q251 -2 500 34 T946 223'],
              ['tall-orbit', 'M70 327 Q118 60 500 11 Q746 -18 920 76'],
            ].map(([style, arc]) => (
              <g className={style} key={style} stroke="currentColor">
                <path d={arc} strokeWidth="1.25" strokeDasharray="3 7" />
                <path
                  className="star-trail"
                  d={arc + ' Q935 408 500 315'}
                  strokeWidth="2"
                  pathLength="1"
                />
                <path
                  className="homebound"
                  d={arc + ' Q935 408 500 315'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="0.001 0.999"
                />
              </g>
            ))}
          </svg>
          <div className="lost-stars" hidden>
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                data-star={n}
                aria-label={'Collect star ' + n}
                aria-pressed="false"
              >
                <i />
              </button>
            ))}
          </div>
        </div>
        <h1>
          Lost in <em>orbit.</em>
          <span className="sr-only"> Page not found</span>
        </h1>
        <p className="star-progress" role="status">
          This page is missing. You can still find your way home.
        </p>
        <div className="actions">
          <a className="action solid" href="/">
            Return home <Arrow />
          </a>
          <a className="action" href="/domains">
            Explore domains <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
