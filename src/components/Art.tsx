const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const { sin, cos, round, PI } = Math;
const wave = (i: number, water: boolean) =>
  range(41)
    .map((j) => {
      const x = j * 16;
      const y =
        100 +
        i * 5 +
        (water
          ? 30 * sin(x / 90 + i * 0.06) + 12 * sin(x / 52 + i * 0.09)
          : 60 * cos(x / 145 + i * 0.025) + 45 * sin(x / 115 - i * 0.055) - x * 0.11 + 30);
      return (j ? 'L' : 'M') + x + ' ' + round(y);
    })
    .join('');

export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
    >
      <path transform={down ? 'rotate(90 12 12)' : undefined} d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}
export function Link({
  href,
  children,
  solid = false,
}: {
  href: string;
  children: React.ReactNode;
  solid?: boolean;
}) {
  return (
    <a className={solid ? 'action solid' : 'action'} href={href}>
      {children}
      <Arrow />
    </a>
  );
}

export function Plate({ kind }: { kind: string }) {
  const land = kind === 'land',
    water = kind === 'water',
    air = kind === 'sky',
    space = kind === 'space';
  return (
    <svg
      className={'plate ' + kind}
      viewBox="0 0 640 450"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".95"
    >
      <circle cx="320" cy="225" r="211" opacity=".18" />
      <circle cx="320" cy="225" r="190" opacity=".42" strokeDasharray="1 7" />
      <path d="M12 225h616M320 9v432" strokeDasharray="2 5" opacity=".25" />
      {land ? (
        <g transform="translate(0 14)">
          {range(47).map((i) => {
            const p = range(81)
              .map((j) => {
                const x = j * 8;
                const z = i * 0.08;
                const y =
                  207 +
                  i * 4 -
                  (120 + 33 * sin(x / 38 + z) + 13 * cos(x / 18 + z)) *
                    Math.exp(-(((x - 330 + 44 * sin(z)) / 167) ** 2)) *
                    Math.exp(-(((i - 16) / 21) ** 2)) +
                  13 * sin(x / 68 + z) +
                  5 * sin(x / 11 + z);
                return (j ? 'L' : 'M') + x + ' ' + round(y);
              })
              .join('');
            return <path key={i} opacity={0.9 - i * 0.014} d={p} />;
          })}
        </g>
      ) : space ? (
        <g className="planet">
          <circle cx="320" cy="225" r="114" />
          {range(15).map((i) => (
            <ellipse
              key={i}
              cx="320"
              cy="225"
              rx={114 - i * 7}
              ry="114"
              transform="rotate(32 320 225)"
              opacity=".43"
            />
          ))}
          {range(5).map((i) => (
            <g key={i} transform={'rotate(' + (-25 + i * 13) + ' 320 225)'}>
              <ellipse cx="320" cy="225" rx={295 - i * 16} ry={49 + i * 10} opacity=".65" />
              <circle cx={615 - i * 16} cy="225" r="4" fill="currentColor" />
            </g>
          ))}
        </g>
      ) : air || water ? (
        <g className="flow">
          {range(48).map((i) => (
            <path
              key={i}
              d={wave(i, water)}
              opacity={0.25 + (i % 8) * 0.09}
              strokeDasharray={air && i % 3 === 1 ? '3 6' : undefined}
            />
          ))}
        </g>
      ) : kind === 'underground' ? (
        range(32).map((i) => (
          <path
            key={i}
            d={'M40 ' + (80 + i * 6) + 'l220 76 105 -30 29 24 206 -60 -230 111 -40 -22 -80 39Z'}
            opacity={0.9 - i * 0.022}
          />
        ))
      ) : kind === 'systems' ? (
        <g>
          {range(4).map((i) => (
            <g key={i} transform={'translate(0 ' + i * 61 + ')'}>
              <g className={'stratum part-' + i}>
                <path d="M94 134 320 38 546 134 320 230Z" opacity=".85" />
                <path d="M156 134 320 65 484 134 320 204Z" strokeDasharray="2 4" />
                <circle cx="320" cy="230" r="5" fill="currentColor" />
                {range(12).map((j) => (
                  <path
                    key={j}
                    opacity=".32"
                    d={'M' + (95 + j * 18) + ' ' + (134 - j * 7.65) + 'l226 96'}
                  />
                ))}{' '}
              </g>
            </g>
          ))}
          <path className="trace" strokeWidth="2" d="M94 134v183l226 96 226-96V134L320 38Z" />
        </g>
      ) : (
        <g>
          {range(19).map((i) => (
            <ellipse
              key={i}
              cx="320"
              cy="225"
              rx="180"
              ry={55 + 2 * i}
              transform={'rotate(' + i * 9.5 + ' 320 225)'}
              opacity=".6"
            />
          ))}
          <path
            className="trace"
            strokeWidth="2"
            d="M90 310l108-130 74 54 66-128 106 178 117-146"
          />
        </g>
      )}
      <g fill="currentColor">
        {range(4).map((i) => (
          <circle
            key={i}
            cx={320 + 211 * cos((i * PI) / 2)}
            cy={225 + 211 * sin((i * PI) / 2)}
            r="2.3"
          />
        ))}
      </g>
    </svg>
  );
}
