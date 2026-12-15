import { Folio } from './Folio';
import { Landscape } from './Cinema';
import { Link } from './Art';

function Walker({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}
      fill="#101D2C"
      stroke="#101D2C"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <path d="M0 0 8-17 15-23 21-6 26-5 M10-18 11-33 18-39 20-26Z" strokeWidth="6" fill="none" />
      <path d="M8-31 15-43 24-38 19-21 10-16Z M2-29 5-42 13-40 9-26Z" />
      <circle cx="22" cy="-46" r="5" />
      <path d="M18-36 23-26 33-31M36-36 28-6" fill="none" />
    </g>
  );
}
export function Ridge() {
  return (
    <>
      <div className="daybreak">
        <div />
      </div>
      <svg
        className="high-pass"
        viewBox="0 0 1600 450"
        preserveAspectRatio="xMidYMax slice"
        fill="#101D2C"
      >
        <path
          opacity=".34"
          d="M0 127 60 111 88 129 96 123 130 147 219 162 256 184 298 182 381 238 500 268 600 251 642 222 723 196 748 205 786 160 834 186 880 180 976 231 1190 274 1350 150 1600 0V450H0Z"
        />
        <path
          opacity=".55"
          d="M0 200 132 180 314 238 532 330 687 305 783 308 842 275 915 283 1075 198 1190 233 1363 148 1501 109 1600 57V450H0Z"
        />
        <path d="M0 258 132 232 186 251 248 249 478 340 551 337 612 364 743 340 767 310 828 298 885 309 924 264 994 256 1012 240 1049 236 1123 215 1156 212 1172 202 1234 195 1266 170 1297 161 1325 164 1377 143 1427 133 1466 138 1506 121 1600 111V450H0Z" />
        <path
          fill="#F4F2EC"
          opacity=".5"
          d="M741 340 767 310 825 298 879 308 924 264 994 256 1012 240 1054 236 1123 215 1156 212 1172 202 1234 195 1266 170 1297 161 1325 164 1377 143 1427 133 1466 138 1506 121 1600 111 1543 128 1506 128 1451 147 1423 140 1382 151 1302 192 1321 171 1266 179 1234 203 1216 201 1157 221 1106 234 1130 219 1041 246 999 263 948 267 906 299 915 279 881 314 811 309Z"
        />
        <Walker x={1090} y={226} scale={0.75} />
        <Walker x={1150} y={213} scale={0.86} />
      </svg>
    </>
  );
}

const journey = [
  {
    scene: 'land',
    label: 'Exposure',
    heading: 'The first step.',
    copy: 'A team arrives at a mountain pass after a storm. The road is gone in places. Before anyone crosses, what could a machine learn about the ground ahead?',
  },
  {
    scene: 'sky',
    label: 'Uncertainty',
    heading: 'The view fades.',
    copy: 'Cloud settles across the ridge. What looked clear a minute ago is difficult to judge. We study how a machine can communicate what it no longer knows.',
  },
  {
    scene: 'space',
    label: 'Responsibility',
    heading: 'People decide.',
    copy: 'The decision to go on belongs to the people responsible for the crossing. Our research starts with what they need to know to make that choice.',
  },
];
export function Crossing() {
  return (
    <>
      <section
        className="crossing"
        data-surface="dark"
        data-header-surface="dark"
        aria-label="An imagined mountain crossing"
      >
        <div className="pass-frames" aria-hidden="true">
          {journey.map(({ scene }, i) => (
            <div key={scene} data-shot={i}>
              <Landscape kind={scene} />
            </div>
          ))}
        </div>
        <div className="pass-copy">
          {journey.map(({ label, heading, copy }, i) => (
            <section className="pass-step" id={'pass-' + i} key={label}>
              <div className="pass-text">
                <div className="label">An imagined crossing / 0{i + 1}</div>
                <h2>{heading}</h2>
                <p className="lead">{copy}</p>
                <nav aria-label={label + ' chapters'}>
                  {journey.map((j, n) => (
                    <a
                      key={j.label}
                      aria-current={n === i ? 'step' : undefined}
                      href={'#pass-' + n}
                    >
                      {j.label}
                    </a>
                  ))}
                </nav>
              </div>
            </section>
          ))}
        </div>
      </section>
      <article className="wrap purpose">
        <div className="label">01 / Defence and Security</div>
        <h2>
          Less risk for the people <em>who go first.</em>
        </h2>
        <p>
          Defence and security are our first priority. Our work starts on land, where uneven ground
          and changing weather can put people at risk before a task even begins.
        </p>
        <div className="questions">
          <h3>Our research questions</h3>
          <ol>
            <li>
              Could a robot carry supplies over difficult ground and ease the physical load on
              people?
            </li>
            <li>How can we make uncertainty clear to the person responsible for a decision?</li>
            <li>
              What can we learn in simulation, and what still needs to be tested on real terrain?
            </li>
          </ol>
        </div>
        <div className="questions">
          <h3>Where we are today</h3>
          <div>
            <p>
              INKAA is at the research stage. The crossing is an illustration of the questions we
              ask. We make no claims of defence contracts, deployed systems or field results.
            </p>
            <Link href="/research">Explore our research</Link>
          </div>
        </div>
      </article>
      <Folio path="/applications/defence-and-security" />
      <div className="next-pass" data-surface="dark" data-header-surface="dark">
        <Landscape kind="land" />
        <div className="wrap">
          <div className="label">Continue / Applications</div>
          <Link href="/applications/industrial-logistics">Industrial Logistics</Link>
        </div>
      </div>
    </>
  );
}
