import { elevation } from '../lib/elevation';
// An isometric relief model for the research chapter. Light comes from the upper left.
function Bed() {
  return (
    <defs>
      <linearGradient id="bed" x2=".8" y2=".4">
        <stop stopColor="#F4F2EC" stopOpacity=".7" />
        <stop offset="1" stopColor="#F4F2EC" stopOpacity=".08" />
      </linearGradient>
    </defs>
  );
}

// Render the dense triangular mesh once at build time. Home and Research
// share a single SVG image instead of laying out over 1,000 SVG elements.
export function ReliefSurface() {
  const n = 16;
  const point = (a: number, b: number) => {
    const x = a / n,
      y = b / n;
    return [320 + (a - b) * 18, 110 + (a + b) * 8.6 - Math.round(elevation(x, y))];
  };
  const rows = Array.from({ length: n }, (_, i) => i);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 640 500"
      width="640"
      height="500"
      fill="#101D2C"
    >
      <Bed />
      {rows.map((i) => (
        <g key={i}>
          {rows.map((j) => {
            const [a, b, c, d] = [
              point(i, j),
              point(i + 1, j),
              point(i + 1, j + 1),
              point(i, j + 1),
            ];
            const face = (p: number[], q: number[], r: number[], amount: number) => (
              <path
                d={'M' + p + 'L' + q + ' ' + r + 'Z'}
                fill="#F4F2EC"
                opacity={Math.min(0.98, Math.max(0.035, amount))}
              />
            );
            return (
              <g key={j}>
                <path d={'M' + a + 'L' + b + ' ' + c + ' ' + d + 'Z'} />
                {face(a, b, d, 0.5 + (d[1] - b[1]) * 0.021 + (a[1] - 110 - (i + j) * 8.6) * -0.002)}
                {face(c, b, d, 0.27 + (d[1] - b[1]) * 0.018 + (c[1] - a[1]) * 0.008)}
                {j === n - 1 && (
                  <path
                    d={'M' + d + 'L' + c + 'V' + (135 + (i + j + 2) * 8.6) + 'l-18 -8.6Z'}
                    stroke="url(#bed)"
                    fill="#101D2C"
                  />
                )}
                {i === n - 1 && (
                  <path
                    d={'M' + b + 'L' + c + 'V' + (135 + (i + j + 2) * 8.6) + 'l18 -8.6Z'}
                    stroke="url(#bed)"
                    fill="#101D2C"
                  />
                )}
              </g>
            );
          })}
        </g>
      ))}
      <path
        d="M110 279l79-45 40 1 42 10 42-25 38 1 37-29 31-70"
        stroke="#F4F2EC"
        strokeWidth="3.5"
        strokeDasharray="3 7"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M419 123V64l35 10-35 11" fill="#F4F2EC" stroke="#F4F2EC" strokeWidth="3" />
    </svg>
  );
}

export function Simulation() {
  return (
    <figure data-terrain="">
      <div className="model-stage">
        <canvas
          hidden
          width="640"
          height="500"
          tabIndex={0}
          aria-label="Terrain model. Drag or use the arrow keys to rotate and tilt. Home resets the view."
        />
        <svg className="relief" viewBox="0 0 640 500" aria-hidden="true" fill="#101D2C">
          <Bed />
          {[76, 47, 18].map((dy, i) => (
            <g key={dy} transform={'translate(0 ' + dy + ')'}>
              <path d="M32 247.6 320 110 608 247.6v11L320 396.2 32 258.6Z" stroke="url(#bed)" />
              <path
                d="M32 247.6 320 110 608 247.6 320 385.2Z"
                fill="url(#bed)"
                opacity={0.24 + i * 0.12}
              />
            </g>
          ))}
          <image className="relief-top" href="/terrain-surface.svg" width="640" height="500" />
        </svg>
      </div>
      <figcaption className="terrain-controls">
        <span>Drag to rotate</span>
        <output aria-live="off" aria-label="Rotation and tilt" />
        <button type="button" data-view="left" aria-label="Rotate terrain left">
          ←
        </button>
        <button type="button" data-view="right" aria-label="Rotate terrain right">
          →
        </button>
        <button type="button" data-view="plan" aria-pressed="false">
          High view
        </button>
        <button type="button" data-view="reset">
          Reset
        </button>
      </figcaption>
    </figure>
  );
}
