import { Landscape } from './Cinema';
import { Plate } from './Art';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const ink = '#101D2C';
const paper = '#F4F2EC';
const layers = ['sky', 'space', 'land', 'underground', 'water'];

// Each study fits the same square so it can also be unfolded beside the article.
export function Study({ act }: { act: string }) {
  const nodes = range(38).map((i) => {
    const a = i * 2.4,
      r = 32 + Math.sqrt(i) * 40;
    return [Math.round(300 + Math.cos(a) * r), Math.round(300 + Math.sin(a) * r)];
  });
  return (
    <svg
      className={'study ' + act}
      viewBox="0 0 600 600"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {act === 'assemble' &&
        range(7).map((i) => (
          <g key={i} transform={'translate(0 ' + (130 + i * 55) + ')'}>
            <g className="deck">
              <path d="M52 0 300-112 548 0V10L300 122 52 10Z" fill={ink} />
              <path
                d="M52 0 300-112 548 0 300 112Z"
                fill={paper}
                fillOpacity={i === 0 ? 0.55 : 0.17}
              />
              <path d="M101 0 300-90 499 0 300 90Z" strokeDasharray="3 5" />
            </g>
          </g>
        ))}
      {act === 'slalom' && (
        <g strokeLinecap="round">
          <path
            d="M85 536 C512 451 57 360 354 294 S541 135 329 87"
            strokeWidth="53"
            opacity=".22"
          />
          <path
            d="M85 536 C512 451 57 360 354 294 S541 135 329 87"
            strokeWidth="2"
            strokeDasharray="6 10"
            className="road"
          />
          <path d="M354 294 Q71 225 126 113" strokeWidth="3" strokeDasharray="1 9" />
          {[
            [85, 536],
            [354, 294],
            [329, 87],
            [126, 113],
          ].map(([x, y]) => (
            <g key={x}>
              <circle cx={x} cy={y} r="13" fill={ink} strokeWidth="3" />
              <circle cx={x} cy={y} r="26" />
            </g>
          ))}
        </g>
      )}
      {act === 'robot' && (
        <g className="flywheel">
          {range(44).map((i) => (
            <path
              key={i}
              transform={'rotate(' + (i * 360) / 44 + ' 300 300)'}
              d="M289 71 291 30H309L311 71Z"
              fill="currentColor"
              fillOpacity=".54"
            />
          ))}
          {[228, 220, 183, 146, 100, 76].map((r) => (
            <circle key={r} cx="300" cy="300" r={r} strokeWidth={r === 220 ? 9 : 1.5} />
          ))}
          {range(16).map((i) => (
            <g key={i} transform={'rotate(' + i * 22.5 + ' 300 300)'}>
              <circle cx="300" cy="94" r="6" />
              <path d="M300 118V152" strokeWidth="24" />
              <path d="M300 155V200" />
            </g>
          ))}
        </g>
      )}
      {act === 'idea' && (
        <g className="constellation">
          {nodes.map(([x, y], i) => (
            <g key={i}>
              {nodes
                .slice(0, i)
                .filter(([a, b]) => Math.hypot(x - a, y - b) < 156)
                .map(([a, b], j) => (
                  <path key={j} d={'M' + x + ' ' + y + 'L' + a + ' ' + b} opacity=".48" />
                ))}
              <circle cx={x} cy={y} r={i % 5 === 0 ? 9 : 3} fill="currentColor" />
            </g>
          ))}
        </g>
      )}
      {act === 'rewind' &&
        range(22).map((i) => (
          <rect
            key={i}
            x={28 + i * 10}
            y={28 + i * 10}
            width={544 - i * 20}
            height={544 - i * 20}
            transform={'rotate(' + i * 3 + ' 300 300)'}
            opacity={1 - i * 0.04}
            strokeWidth="2"
          />
        ))}
      {act === 'stack' &&
        range(6).map((i) => (
          <g
            key={i}
            transform={
              'translate(' +
              (300 + [0, -82, 82, -164, 0, 164][i]) +
              ' ' +
              [145, 278, 278, 411, 411, 411][i] +
              ')'
            }
          >
            <path d="M-78 0 0-41 78 0V88L0 129 -78 88Z" fill={ink} />
            <path d="M-78 0 0-41 78 0 0 41Z" fill={paper} fillOpacity=".65" />
            <path d="M78 0 0 41V129L78 88Z" fill={paper} fillOpacity=".24" />
          </g>
        ))}
      {act === 'shell' &&
        range(10).map((i) => (
          <path
            key={i}
            transform={'translate(300 280) scale(' + (1 - i * 0.073) + ')'}
            d="M0-244Q125-163 224-181V-32Q224 177 0 288Q-224 177-224-32V-181Q-125-163 0-244Z"
            strokeWidth="2"
            fill="currentColor"
            fillOpacity=".032"
          />
        ))}
      {act === 'balance' && (
        <g strokeWidth="2">
          <path d="M178 526 300 324 422 526Z" fill={paper} fillOpacity=".12" />
          <path d="M35 357L565 291" strokeWidth="10" />
          <circle cx="169" cy="237" r="100" fill={paper} fillOpacity=".35" />
          <path d="M348 189 479 171 497 298 365 315Z" fill={paper} fillOpacity=".68" />
        </g>
      )}
      {act === 'turn' &&
        range(12).map((i) => (
          <path
            key={i}
            d="M300 512 Q195 420 38 453V117Q199 83 300 174 Q409 83 562 117V453Q420 420 300 512V174"
            transform={'translate(0 ' + (44 - i * 8) + ')'}
            fill={ink}
            strokeWidth="2"
          />
        ))}
      {act === 'shy' &&
        range(38).map((i) => (
          <ellipse
            key={i}
            cx="300"
            cy="300"
            rx="255"
            ry="132"
            transform={'rotate(' + i * 4.75 + ' 300 300)'}
            opacity=".65"
          />
        ))}
      {act === 'beacon' &&
        range(7).map((i) => (
          <circle
            key={i}
            cx="300"
            cy="300"
            r={54 + i * 39}
            strokeWidth={8 - i}
            opacity={1 - i * 0.12}
          />
        ))}
    </svg>
  );
}

export function Scenery({ act }: { act: string }) {
  if (act === 'compass' || act === 'fan' || act === 'rewind')
    return (
      <div className={'strips ' + act}>
        {(act === 'compass'
          ? layers
          : act === 'fan'
            ? [
                'defence-and-security',
                'industrial-logistics',
                'infrastructure',
                'emergency-response',
              ]
            : ['land', 'simulation', 'autonomy']
        ).map((kind, i) => (
          <div key={i}>
            <Landscape kind={kind} compact loading={act === 'compass' ? 'eager' : 'lazy'} />
          </div>
        ))}
      </div>
    );
  if (act === 'orbit') return <div className="crescent" />;
  if (act === 'bloom' || act === 'bow')
    return (
      <img
        className="origin-mark"
        alt=""
        src={act === 'bow' ? '/brand/inkaa-wordmark-ivory.svg' : '/brand/inkaa-icon-ivory.svg'}
      />
    );
  if (act === 'test')
    return (
      <div className="highlands">
        <Plate kind="land" />
      </div>
    );
  if (act === 'wave' || act === 'sign')
    return <div className="type-sample">{act === 'wave' ? 'Aa' : '§'}</div>;
  if (['leap', 'bank', 'burrow', 'dive', 'bridge', 'beacon', 'stack'].includes(act))
    return (
      <svg
        viewBox="0 0 1600 800"
        preserveAspectRatio="xMidYMid slice"
        className={'scenic-art ' + act}
        fill={ink}
      >
        {act === 'leap' && (
          <>
            <path
              opacity=".56"
              d="M0 585 117 623 283 582 534 625 777 667 856 611 919 605 970 570 1018 585 1301 529 1369 540 1490 473 1600 457V800H0Z"
            />
            <path d="M0 412 165 486 300 493 492 581 602 576 880 677 990 681 1184 647 1281 578 1332 574 1444 509 1600 454V800H0Z" />
            {range(105).map((i) => (
              <path
                key={i}
                d="M0 0 10-18 6-17 11-28 8-26 15-53 22-26 19-28 24-17 20-18 30 0Z"
                transform={
                  'translate(' +
                  (1170 + i * 4.5) +
                  ' ' +
                  (669 - i * 2.06) +
                  ') scale(' +
                  (0.4 + ((i * 67) % 111) / 84) +
                  ')'
                }
              />
            ))}
          </>
        )}
        {act === 'bank' && (
          <g className="flock">
            {range(11).map((i) => (
              <path
                key={i}
                d="M-32-11Q-9-11 0 0Q9-11 32-11Q6-6 0 7Q-6-6-32-11"
                transform={
                  'translate(' +
                  (505 + i * 67) +
                  ' ' +
                  (260 + Math.abs(5 - i) * 33 + Math.sin(i * 8) * 31) +
                  ') scale(' +
                  (0.36 + i * 0.051) +
                  ')'
                }
              />
            ))}
          </g>
        )}
        {act === 'dive' && (
          <g className="shoal">
            {range(32).map((i) => (
              <path
                key={i}
                opacity={0.47 + (i % 6) * 0.1}
                d="M-30 0Q-13-15 12-3L24-11 22 0 24 11 12 3Q-13 15-30 0Z"
                transform={
                  'translate(' +
                  (470 + i * 29) +
                  ' ' +
                  (483 + Math.sin(i * 11) * 50 + Math.cos(i * 0.35) * 65) +
                  ') rotate(-12) scale(' +
                  (0.27 + (i % 7) * 0.13) +
                  ')'
                }
              />
            ))}
          </g>
        )}
        {act === 'burrow' && (
          <>
            <path
              d="M0 0H1600V800H1410L1393 733 1429 644 1396 591 1440 534 1393 505 1343 326 1278 216 1190 239 1147 164 1010 186 932 151 899 194 792 172 716 235 671 204 616 223 542 352 501 319 417 378 377 515 284 645 318 800H0Z"
              opacity=".8"
            />
            <path d="M0 0H1600V800L1541 690 1490 423 1368 221 1240 134 1061 110 1007 144 808 91 580 167 452 150 307 309 264 416 105 696 84 800H0Z" />
          </>
        )}
        {act === 'bridge' && (
          <g stroke={ink} fill="none">
            <path d="M0 694L1600 527" strokeWidth="23" />
            {[410, 1240].map((x, i) => (
              <g key={x} transform={'translate(' + x + ' ' + (652 - i * 87) + ')'}>
                <path d="M-22 198-8-308H8L22 198Z" fill={ink} />
                {range(11).map((j) => (
                  <path
                    key={j}
                    d={
                      'M0 ' +
                      (-302 + 12 * j) +
                      'L' +
                      (-374 + 26 * j) +
                      ' ' +
                      (38 - j * 2.6) +
                      'M0 ' +
                      (-302 + 12 * j) +
                      'L' +
                      (374 - 26 * j) +
                      ' ' +
                      (-38 + j * 2.6)
                    }
                    strokeWidth="2.5"
                  />
                ))}
              </g>
            ))}
          </g>
        )}
        {act === 'beacon' && (
          <g transform="translate(789 487)">
            <path d="M0 0 873-370V-21Z" fill={paper} opacity=".32" className="lamp" />
            <path d="M-42 284 -21-3H21L42 284Z M-32-8H32V2H-32Z M-24-45 0-65 24-45Z" />
            <path stroke={ink} strokeWidth="5" d="M-17-46V-6M17-46V-6" />
            <circle cy="-27" r="10" fill={paper} />
            <path d="M-859 205-335 212-225 192-103 197-46 156 18 175 94 181 283 256 867 151V352H-859Z" />
          </g>
        )}
        {act === 'stack' && (
          <g transform="translate(958 488) skewY(-7)">
            {range(24).map((i) => (
              <g
                key={i}
                transform={
                  'translate(' + (i % 6) * 119 + ' ' + (Math.floor(i / 6) * 65 - (i % 6) * 38) + ')'
                }
              >
                <rect width="117" height="63" />
                <path
                  stroke={paper}
                  opacity=".2"
                  strokeWidth="46"
                  strokeDasharray="2 7"
                  d="M10 31H111"
                />
              </g>
            ))}
          </g>
        )}
      </svg>
    );
  return <Study act={act} />;
}
