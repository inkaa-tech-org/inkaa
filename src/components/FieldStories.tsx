import { Folio } from './Folio';
import type { ReactNode } from 'react';
import { Landscape } from './Cinema';
import { Study } from './Scenery';
import { Link } from './Art';
import { sceneFor } from './Chapter';

const openings: Record<string, [string, string]> = {
  leap: ['Footing', 'A path can change with a single step.'],
  bank: ['Altitude', 'Wind changes the route as you fly.'],
  dive: ['Depth', 'What can you see below the surface?'],
  orbit: ['Distance', 'The reply from Earth can come too late.'],
  burrow: ['Descent', 'Where the daylight ends, so does the familiar map.'],
  slalom: ['Judgement', 'When should a machine stop?'],
  robot: ['Mechanics', 'A decision becomes a physical movement.'],
  idea: ['Perception', 'What is missing from the picture?'],
  rewind: ['Iteration', 'Change one condition. Run the journey again.'],
  stack: ['Movement', 'A factory floor ends at the gate.'],
  bridge: ['Access', 'The hardest places to reach still need a closer look.'],
  beacon: ['First response', 'What can we learn before someone goes in?'],
};
type Section = [ReactNode, ReactNode];
export function FieldStory({
  path,
  sections,
  children,
  label,
  next,
}: {
  path: string;
  sections: Section[];
  children: ReactNode;
  label: string;
  next: { path: string; title: string };
}) {
  const { act, landscape } = sceneFor(path);
  const [theme, question] = openings[act];
  const art = (kind: string = landscape) => (
    <div className="field-photo" aria-hidden="true">
      <Landscape kind={kind} />
    </div>
  );
  const illustration = (
    <div className="field-machine" aria-hidden="true">
      <Study act={act} />
    </div>
  );
  const title = (
    <div className="field-caption">
      <div className="label">
        {label} / {theme}
      </div>
      <p>{question}</p>
    </div>
  );
  const essay = <div className="field-prose">{children}</div>;
  const index = (
    <nav className="field-index" aria-label="On this page">
      {sections.map(([heading], i) => (
        <a key={i} href={'#topic-' + i}>
          <small>0{i + 1}</small>
          {heading}
        </a>
      ))}
    </nav>
  );
  const topics = sections.map(([heading, copy], i) => (
    <section className="field-topic" id={'topic-' + i} key={i}>
      <div className="field-no" aria-hidden="true">
        0{i + 1}
      </div>
      <div>
        <h2>{heading}</h2>
        {typeof copy === 'string' ? <p>{copy}</p> : copy}
      </div>
    </section>
  ));
  const night = { 'data-surface': 'dark', 'data-header-surface': 'dark' } as const;
  function story() {
    switch (act) {
      case 'leap':
        return (
          <>
            <div className="field-duo">
              {title}
              {essay}
            </div>
            <div className="field-overlook" {...night}>
              {art()}
              {index}
            </div>
            <div className="field-terraces">{topics}</div>
          </>
        );
      case 'bank':
        return (
          <>
            <div className="field-summit" {...night}>
              {art()}
              {title}
            </div>
            <div className="field-duo">
              {index}
              {essay}
            </div>
            <div className="field-flight">{topics}</div>
          </>
        );
      case 'dive':
        return (
          <>
            <div className="field-duo">
              {essay}
              {title}
            </div>
            <div className="field-depths" {...night}>
              <div>
                {art()}
                {index}
              </div>
              <div>{topics}</div>
            </div>
          </>
        );
      case 'orbit':
        return (
          <div className="field-space" {...night}>
            <div className="field-summit">
              {art()}
              {title}
            </div>
            <div className="field-duo">
              {essay}
              {index}
            </div>
            <div className="field-orbits">{topics}</div>
          </div>
        );
      case 'burrow':
        return (
          <>
            <div className="field-cave" {...night}>
              {title}
              {art()}
              {essay}
            </div>
            <div className="field-duo">
              {index}
              <div>{topics}</div>
            </div>
          </>
        );
      case 'slalom':
        return (
          <>
            <div className="field-duo">
              {title}
              {essay}
            </div>
            <div className="field-route" {...night}>
              {illustration}
              <div>
                {index}
                {topics}
              </div>
            </div>
          </>
        );
      case 'robot':
        return (
          <>
            <div className="field-bench">
              <div>
                {title}
                {index}
              </div>
              {illustration}
            </div>
            <div className="field-duo">
              {essay}
              <div>{topics}</div>
            </div>
          </>
        );
      case 'idea':
        return (
          <>
            <div className="field-duo">
              {illustration}
              <div>
                {title}
                {essay}
              </div>
            </div>
            <div className="field-network" {...night}>
              {index}
              <div>{topics}</div>
            </div>
          </>
        );
      case 'rewind':
        return (
          <>
            <div className="field-experiment">
              {title}
              {index}
            </div>
            <div className="field-duo">
              {essay}
              {illustration}
            </div>
            <div className="field-takes">
              {topics.map((topic, i) => (
                <div key={i}>
                  {art(['land', 'sky', 'water'][i])}
                  {topic}
                </div>
              ))}
            </div>
          </>
        );
      case 'stack':
        return (
          <>
            <div className="field-load" {...night}>
              {illustration}
              {title}
            </div>
            <div className="field-duo">
              {essay}
              {index}
            </div>
            <div className="field-crates">{topics}</div>
          </>
        );
      case 'bridge':
        return (
          <>
            <div className="field-span">
              {title}
              {art()}
            </div>
            <div className="field-duo">
              {index}
              {essay}
            </div>
            <div className="field-arches" {...night}>
              {topics}
            </div>
          </>
        );
      case 'beacon':
        return (
          <>
            <div className="field-duo">
              <div>
                {title}
                {index}
              </div>
              {essay}
            </div>
            <div className="field-light" {...night}>
              <div>{topics}</div>
              {illustration}
            </div>
          </>
        );
      default:
        throw new Error('Missing story for ' + path);
    }
  }
  return (
    <article className={'field ' + act}>
      {story()}
      <Folio path={path} />
      <div className="field-next">
        <Link href={next.path}>Next / {next.title}</Link>
      </div>
    </article>
  );
}
