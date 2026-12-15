import { paintTerrain } from './relief-renderer';

export type Illustration = { width: number; height: number } & (
  | { kind: 'terrain'; yaw: number; elevation: number }
  | { kind: 'world'; count: number; rotation: number; angle: number; tilt: number; stride: number }
);

function cloud(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * i + 1) / count,
      r = Math.sqrt(1 - y * y),
      a = 2.39996323 * i;
    return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
  });
}
let points: ReturnType<typeof cloud> = [];

export function paintIllustration(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  frame: Illustration
) {
  if (frame.kind === 'terrain') {
    ctx.setTransform(frame.width / 640, 0, 0, frame.height / 500, 0, 0);
    paintTerrain(ctx, frame.yaw, frame.elevation);
    return;
  }
  const { width, count, angle, rotation, tilt, stride } = frame;
  if (points.length !== count) points = cloud(count);
  const r = width * 0.399;
  const c = Math.cos(rotation),
    s = Math.sin(rotation),
    v = Math.cos(tilt),
    u = Math.sin(tilt);
  ctx.clearRect(0, 0, width, width);
  ctx.fillStyle = '#101D2C';

  for (let i = 0; i < points.length; i += stride) {
    const [x, y, z] = points[i];
    const dx = x * c - z * s,
      dz = z * c + x * s,
      dy = y * v - dz * u,
      depth = dz * v + y * u;
    const band = Math.sin(x * 8 + y * 4 + Math.sin(z * 7 + angle) * 2 + angle * 3);
    const wave = 1 + 0.035 * band + 0.09 * Math.pow(Math.sin(dy * 3 + angle), 8);
    const size = (0.0014 + 0.0014 * (depth + 1) + 0.0017 * Math.max(0, band)) * width;
    ctx.globalAlpha = 0.47 + 0.36 * depth + 0.15 * band;
    ctx.fillRect(width * 0.5 + dx * r * wave, width * 0.5 + dy * r * wave, size, size);
  }
}
