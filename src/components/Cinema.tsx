import { Companion } from './Companion';
import { domains } from '../lib/collections';
import { Arrow, Link } from './Art';

export function Landscape({
  kind,
  priority = false,
  loading = priority ? 'eager' : 'lazy',
  compact = false,
}: {
  kind: string;
  priority?: boolean;
  loading?: 'eager' | 'lazy';
  compact?: boolean;
}) {
  return (
    <picture className="landscape">
      {!compact && <source media="(max-width: 760px)" srcSet={'/scenes/' + kind + '-sm.webp'} />}
      <img
        alt=""
        src={'/scenes/' + kind + (compact ? '-sm.webp' : '.webp')}
        loading={loading}
        fetchPriority={priority ? 'high' : 'low'}
        width="1920"
        height="1080"
      />
    </picture>
  );
}

const headlines = [
  ['Beyond the', 'horizon.'],
  ['Into the', 'sky.'],
  ['Below the', 'surface.'],
  ['Out into', 'space.'],
  ['Under the', 'earth.'],
];

const emblems = [
  'M2 26 13 8l6 10 5-6 10 14H2Zm7-11 5 3 3-3',
  'M2 11h19q8 0 6-6t-7 1M2 17h28q5 0 4-4M6 23h16q8 0 5 6t-7-1',
  'M2 11q4-6 8 0t8 0 8 0 8 0M2 18q4-6 8 0t8 0 8 0 8 0M2 25q4-6 8 0t8 0 8 0 8 0',
  'M7 18a11 11 0 1 1 22 0 11 11 0 1 1-22 0M7 17C-11 34 18 24 28 16S35 5 27 9',
  'M2 10l16-6 16 6-16 7Zm0 7 16 7 16-7M2 24l16 7 16-7',
];

function StageArt() {
  return (
    <div className="flight-space">
      <div className="perch" aria-hidden="true" />
      <Companion />
    </div>
  );
}
export function Opening() {
  return (
    <section
      className="hero"
      data-scene="land"
      data-surface="dark"
      data-header-surface="dark"
      aria-label="INKAA overview"
    >
      <div className="panorama">
        <div className="vista" aria-hidden="true">
          <div className="film">
            <Landscape kind="land" priority />
          </div>
          <div className="haze" />
          <canvas data-horizon-canvas="" aria-hidden="true" />
        </div>
        <div className="opening-stage">
          <div className="mast">
            <div className="registration">
              <i aria-hidden="true" /> Robotics &amp; autonomy
            </div>
            <div className="title-mask">
              <h1>
                <span>Beyond the</span> <em>horizon.</em>
              </h1>
              {headlines.slice(1).map(([first, second]) => (
                <div key={second} className="scene-title" aria-hidden="true" hidden>
                  <span>{first}</span> <em>{second}</em>
                </div>
              ))}
            </div>
          </div>
          <StageArt />
          <div className="briefing">
            <p>
              We’re developing robotics and autonomous systems for defence and security, starting on
              land.
            </p>
            <div className="actions">
              <Link href="#domains" solid>
                Explore domains
              </Link>
              <Link href="/company/our-story">Our story</Link>
            </div>
          </div>
        </div>
        <div className="reel" role="group" aria-label="Environment scenes">
          <div className="frames" hidden>
            {domains.map((d, i) => (
              <button
                key={d.slug}
                data-scene={d.slug}
                type="button"
                aria-label={'Show ' + d.title}
                aria-pressed={i === 0}
              >
                <svg
                  viewBox="0 0 36 36"
                  width="32"
                  height="32"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.55"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={emblems[i]} />
                </svg>
                <span>{d.title}</span>
              </button>
            ))}
            <i className="tide" aria-hidden="true" />
          </div>
          <div className="frame-actions" hidden>
            <button data-direction="-1" aria-label="Previous scene" type="button">
              <Arrow />
            </button>
            <span className="count">
              <span data-frame-number="">01</span> / 05
            </span>
            <button data-direction="1" aria-label="Next scene" type="button">
              <Arrow />
            </button>
          </div>
          <a href="#introduction" className="scroll-sign" aria-label="Skip to introduction">
            <Arrow down />
          </a>
        </div>
      </div>
    </section>
  );
}

export function PointWorld() {
  return (
    <div className="world" aria-hidden="true">
      <svg viewBox="0 0 500 500" fill="none" stroke="currentColor">
        <circle cx="250" cy="250" r="222" opacity=".32" strokeDasharray="1 6" />
        <circle cx="250" cy="250" r="245" opacity=".15" />
        <g className="guide-sphere">
          {Array.from({ length: 24 }, (_, i) => (
            <ellipse
              key={i}
              cx="250"
              cy="250"
              rx="200"
              ry={25 + i * 5}
              transform={'rotate(' + i * 7.5 + ' 250 250)'}
              strokeDasharray="1 6"
            />
          ))}
        </g>
        <path d="M2 250h35m426 0h35M250 2v35m0 426v35" />
      </svg>
      <canvas data-cloud="" />
    </div>
  );
}
export function SceneIndex() {
  return (
    <div className="rail" aria-hidden="true">
      <div />
    </div>
  );
}
