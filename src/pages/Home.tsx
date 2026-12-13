import { Simulation } from '../components/Simulation';
import { Opening, PointWorld, Landscape, SceneIndex } from '../components/Cinema';
import { Arrow, Link, Plate } from '../components/Art';
import { applications, domains, technology } from '../lib/collections';
const domainNotes = [
  'Machines that can read uneven ground and adapt to changing conditions.',
  'Autonomy in shifting air, with a limited view of the world below.',
  'Navigation across moving surfaces and in low visibility underwater.',
  'Onboard decisions when a signal from Earth takes too long.',
  'Finding a way through enclosed spaces without GPS.',
];
const appNotes = [
  'Moving material on uneven ground.',
  'Inspecting hard-to-reach structures.',
  'Helping responders assess hazardous sites.',
  'Improving awareness while limiting human exposure.',
];
const techNotes = [
  'Decide how to move.',
  'Turn decisions into motion.',
  'Interpret what sensors see.',
  'Test assumptions before field trials.',
];
export function DomainSequence() {
  return (
    <div className="sequence">
      <div className="plate-stack" aria-hidden="true">
        {domains.map((d) => (
          <div key={d.slug} data-plate={d.slug} className={d.order === 1 ? 'selected' : ''}></div>
        ))}
      </div>
      <div>
        {domains.map((d, i) => (
          <article className="domain" key={d.slug} data-domain-step={d.slug}>
            <div className="label">
              {d.indexCode} / 05 <span className="rule" />
              {i === 0 ? 'Active focus' : 'Long-term research'}
            </div>
            <h3>{d.title}</h3>
            <div className="scope plate" aria-hidden="true">
              <Landscape kind={d.slug} />
            </div>
            <p>{domainNotes[i]}</p>
            <Link href={d.path}>Explore {d.title}</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
export function Applications() {
  return (
    <div className="use-cases">
      {applications.map((a, i) => (
        <a key={a.slug} href={a.path}>
          <svg
            className="symbol"
            viewBox="0 0 80 80"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <path
                key={n}
                transform={
                  [
                    'translate(0 ' + n * 6 + ')',
                    'translate(' + n * 7 + ' 0)',
                    'rotate(' + n * 30 + ' 40 40)',
                    'rotate(' + n * 60 + ' 40 40)',
                  ][i]
                }
                d={
                  [
                    'M8 23 40 7 72 23 40 39Z',
                    'M8 68V28l27-16v56',
                    'M40 5Q11 40 40 75Q69 40 40 5',
                    'M40 40V6L57 23Z',
                  ][i]
                }
              />
            ))}
          </svg>
          <h3>{a.title}</h3>
          <p>{appNotes[i]}</p>
          <Arrow />
        </a>
      ))}
    </div>
  );
}
export function Technology() {
  return (
    <div className="two architecture">
      <Plate kind="systems" />
      <div>
        {technology.map((t, i) => (
          <a href={t.path} key={t.slug}>
            <span className="label">0{i + 1}</span>
            <div>
              <h3>{t.title}</h3>
              <p>{techNotes[i]}</p>
            </div>
            <Arrow />
          </a>
        ))}
      </div>
    </div>
  );
}
export function Home() {
  return (
    <>
      <Opening />
      <SceneIndex />
      <section id="introduction" className="band" data-surface="light" data-header-surface="light">
        <div className="wrap two">
          <PointWorld />
          <div data-reveal="up">
            <div className="label">01 / INKAA</div>
            <h2>
              Our work begins <em>on land.</em>
            </h2>
            <p className="lead">
              Gravel shifts. Rain obscures a sensor. A path that looked clear a second ago is
              blocked. We study how machines can respond to changes like these while people stay in
              control.
            </p>
            <Link href="/domains/land">Why land comes first</Link>
          </div>
        </div>
      </section>
      <section className="band" id="domains" data-surface="dark" data-header-surface="dark">
        <div className="wrap">
          <div className="label">02 / Domains</div>
          <h2 data-reveal="up">
            Five domains. <em>One intelligence.</em>
          </h2>
          <DomainSequence />
        </div>
      </section>
      <section className="band" data-surface="light" data-header-surface="light">
        <div className="wrap">
          <div className="label">03 / Technology</div>
          <h2 data-reveal="up">
            How machines <em>move.</em>
          </h2>
          <Technology />
          <Link href="/technology">Explore our technology</Link>
        </div>
      </section>
      <section className="band" data-surface="dark" data-header-surface="dark">
        <div className="wrap two lab">
          <div data-reveal="up">
            <div className="label">04 / Research</div>
            <h2>
              Learning from <em>failure.</em>
            </h2>
            <p className="lead">
              A simulation lets us run the same journey again with less grip, poorer visibility or a
              missing signal. Each change tells us where a system needs work.
            </p>
            <Link href="/research">Our research approach</Link>
          </div>
          <div className="lab-scene">
            <Simulation />
          </div>
        </div>
      </section>
      <section className="band" data-surface="light" data-header-surface="light">
        <div className="wrap">
          <div className="label">05 / Applications</div>
          <h2 data-reveal="up">
            Where it could <em>help.</em>
          </h2>
          <Applications />
          <Link href="/applications">All applications</Link>
        </div>
      </section>
      <section className="band closing" data-surface="dark" data-header-surface="dark">
        <Landscape kind="sky" />
        <div className="wrap" data-reveal="up">
          <img src="/brand/inkaa-icon-ivory.svg" width="72" height="72" alt="" />
          <h2>
            Beyond human <em>limits.</em>
          </h2>
          <Link href="/contact" solid>
            Contact INKAA
          </Link>
        </div>
      </section>
    </>
  );
}
