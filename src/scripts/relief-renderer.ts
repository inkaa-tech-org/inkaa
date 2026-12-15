// A small orthographic renderer. Every triangle, including its normal and route
// markers, comes from the same height field as the server-rendered relief.
import { elevation } from '../lib/elevation';

type Vertex = { x: number; y: number; z: number; u: number; v: number };
const rad = Math.PI / 180;
const ink = '#101D2C',
  ivory = '#F4F2EC';
const palette = Array.from(
  { length: 101 },
  (_, i) => 'rgb(' + [16 + 2.28 * i, 29 + 2.13 * i, 44 + 1.92 * i].map(Math.round).join(',') + ')'
);
const n = 32;
const point = (x: number, y: number, z: number): Vertex => ({
  x: x - 0.5,
  y: y - 0.5,
  z,
  u: 0,
  v: 0,
});
const vertex = (x: number, y: number) => point(x, y, elevation(x, y) / 410);
const grid = Array.from({ length: n + 1 }, (_, i) =>
  Array.from({ length: n + 1 }, (_, j) => vertex(i / n, j / n))
);
const route = [
  [0.16, 0.85],
  [0.24, 0.73],
  [0.42, 0.71],
  [0.51, 0.56],
  [0.64, 0.53],
  [0.72, 0.42],
  [0.78, 0.25],
];
const markers = new Map<number, Vertex[]>();
for (let k = 1; k < route.length; k++) {
  const [a, b] = route[k - 1],
    [c, d] = route[k];
  const count = Math.ceil(Math.hypot(c - a, d - b) * 40);
  for (let t = 0; t < count; t++) {
    const x = a + ((c - a) * t) / count,
      y = b + ((d - b) * t) / count;
    const key = Math.floor(x * n) * n + Math.floor(y * n);
    const list = markers.get(key) ?? [];
    list.push(vertex(x, y));
    markers.set(key, list);
  }
}
const flag = vertex(0.78, 0.25);

export function paintTerrain(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  angle: number,
  tilt: number
) {
  const sin = Math.sin(angle * rad),
    cos = Math.cos(angle * rad);
  const pitch = Math.sin(tilt * rad),
    up = Math.cos(tilt * rad);
  // Fit both the summit flag and the lowest corner throughout a full turn.
  const scale = Math.min(
    397,
    253 / (0.708 * pitch + 0.245 * up),
    171 / (0.38 * pitch + 0.339 * up)
  );
  const project = (p: Vertex) => {
    p.u = 320 + scale * (p.x * cos - p.y * sin);
    p.v = 234 + scale * ((p.x * sin + p.y * cos) * pitch - p.z * up);
    return p;
  };
  ctx.clearRect(0, 0, 640, 500);
  ctx.lineJoin = 'round';
  function polygon(points: Vertex[], fill: string, stroke = fill, line = 0.8) {
    ctx.beginPath();
    ctx.moveTo(points[0].u, points[0].v);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].u, points[i].v);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = line;
    ctx.stroke();
  }
  function layer(z: number) {
    return [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ].map(([x, y]) => project(point(x, y, z)));
  }
  for (const z of [-0.22, -0.15, -0.08]) {
    const lower = layer(z - 0.025),
      upper = layer(z);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      polygon([upper[i], upper[j], lower[j], lower[i]], palette[5], palette[43], 1);
    }
    polygon(upper, palette[19], palette[60], 1);
  }
  for (const row of grid) for (const p of row) project(p);
  const lightX = -0.78 * cos + 0.32 * sin,
    lightY = 0.78 * sin + 0.32 * cos;
  function face(a: Vertex, b: Vertex, c: Vertex, dx: number, dy: number) {
    const light = (0.77 - dx * lightX - dy * lightY) / Math.hypot(dx, dy, 1);
    const tone = Math.round(Math.min(98, Math.max(7, 30 + 44 * light + a.z * 65)));
    polygon([a, b, c], palette[tone]);
  }
  function wall(p: Vertex, q: Vertex, shade: number) {
    polygon(
      [p, q, project({ ...q, z: -0.08 }), project({ ...p, z: -0.08 })],
      palette[shade],
      palette[42],
      0.65
    );
  }
  // Iterate from the far corner towards the camera to hide distant slopes.
  for (let r = 0; r < n; r++) {
    const i = sin >= 0 ? r : n - 1 - r;
    for (let s = 0; s < n; s++) {
      const j = cos >= 0 ? s : n - 1 - s;
      const a = grid[i][j],
        b = grid[i + 1][j],
        c = grid[i + 1][j + 1],
        d = grid[i][j + 1];
      face(a, b, d, (b.z - a.z) * n, (d.z - a.z) * n);
      face(c, d, b, (c.z - d.z) * n, (c.z - b.z) * n);
      if (r === n - 1) wall(sin >= 0 ? b : a, sin >= 0 ? c : d, 17);
      if (s === n - 1) wall(cos >= 0 ? d : a, cos >= 0 ? c : b, 9);
      const dots = markers.get(i * n + j);
      if (dots)
        for (const dot of dots) {
          const { u, v } = project(dot);
          ctx.beginPath();
          ctx.arc(u, v - 1, 2.8, 0, Math.PI * 2);
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = ivory;
          ctx.fill();
        }
      if (i === Math.floor(0.78 * n) && j === Math.floor(0.25 * n)) {
        const { u, v } = project(flag);
        ctx.beginPath();
        ctx.moveTo(u, v);
        ctx.lineTo(u, v - 54);
        ctx.lineTo(u + 32, v - 45);
        ctx.lineTo(u, v - 35);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.fillStyle = ivory;
        ctx.fill();
        ctx.strokeStyle = ivory;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    }
  }
}
