import { compact } from './quality';
// Only the reflected light is displaced. The wordmark above the water is the supplied SVG.
export function startLake(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scene = canvas.closest<HTMLElement>('.estuary')!;
  const mark = scene.querySelector<HTMLImageElement>('.summit')!;
  const surface = document.createElement('canvas');
  const source = surface.getContext('2d');
  if (!source) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => root.classList.contains('still') || reduced.matches;
  let visible = false,
    ready = false,
    frame = 0,
    last = 0,
    until = 0,
    phase = 0;
  let wakeX = 0.5,
    wakeY = 0.4,
    incident = -5000;
  function paint(now: number) {
    frame = 0;
    if (!visible || !ready || still() || document.hidden) return;
    if (now - last > (compact() ? 42 : 32)) {
      phase += Math.min(now - last, 70) / 1000;
      last = now;
      const w = canvas.width,
        h = canvas.height;
      const t = phase,
        age = (now - incident) / 1000;
      ctx!.clearRect(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        const v = y / h,
          scale = w * (0.0004 + 0.012 * v);
        const r = y / (0.45 + v * 0.55);
        const wave =
          Math.sin(r * 1.51 + t * 1.3) +
          0.6 * Math.sin(r * 0.5 - t * 1.5) +
          0.46 * Math.cos(r * 4.34 - t);
        const displacement = scale * (wave + 0.45 * Math.sin(r * 0.098 + t));
        const sy = Math.max(0, Math.min(h - 1, Math.round(y + (0.008 + v * 0.115) * h * wave)));
        ctx!.globalAlpha = 0.83 - 0.22 * v + 0.1 * Math.cos(r * 3 + t);
        ctx!.drawImage(surface, 0, sy, w, 1, displacement, y, w, 1);
      }
      // A touch sends elliptical waves outwards from the contact point.
      if (age < 1.65) {
        ctx!.save();
        ctx!.translate(wakeX * w, wakeY * h);
        ctx!.scale(1, 0.24);
        for (let i = 0; i < 4; i++) {
          const radius = (age - i * 0.09) * w * 0.21;
          if (radius <= 0) continue;
          ctx!.beginPath();
          ctx!.ellipse(0, 0, radius, radius, 0, 0, Math.PI * 2);
          ctx!.lineWidth = 3;
          ctx!.globalAlpha = (1 - age / 1.65) * (0.48 - i * 0.09);
          ctx!.strokeStyle = '#F4F2EC';
          ctx!.stroke();
        }
        ctx!.restore();
      }
      scene.classList.add('reflected');
    }
    if (now < until) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    if (still()) scene.classList.remove('reflected');
    if (!visible || !ready || still() || document.hidden) return;
    until = performance.now() + 4100;
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function resize() {
    if (!mark.complete || !mark.naturalWidth) return;
    const w = Math.round(Math.min(canvas.clientWidth * devicePixelRatio, compact() ? 960 : 1920));
    const h = Math.round(Math.min(canvas.clientHeight * devicePixelRatio, compact() ? 144 : 320));
    if (!w || !h) return;
    canvas.width = surface.width = w;
    canvas.height = surface.height = h;
    const width = (mark.clientWidth / scene.clientWidth) * w;
    // Reflect from the baseline with perspective compression toward the foreground.
    source!.save();
    source!.scale(1, -1);
    source!.drawImage(mark, (w - width) / 2, -h * 1.125, width, h * 1.38);
    source!.restore();
    ready = true;
    refresh();
  }
  window.addEventListener('inkaa:detail', resize);
  scene.addEventListener('tara:splash', () => {
    wakeX = 0.69;
    wakeY = 0.035;
    incident = performance.now();
    refresh();
  });
  mark.addEventListener('load', resize);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(scene);
  function ripple(e: PointerEvent) {
    if (still()) return;
    const bounds = canvas.getBoundingClientRect();
    if (e.clientY < bounds.top) return;
    wakeX = (e.clientX - bounds.left) / bounds.width;
    wakeY = (e.clientY - bounds.top) / bounds.height;
    incident = performance.now();
    refresh();
  }
  scene.addEventListener('pointerdown', ripple);
  scene.addEventListener('pointermove', (e) => {
    if (performance.now() - incident > 570) ripple(e);
  });
  window.addEventListener('scroll', refresh, { passive: true });
  document.addEventListener('visibilitychange', refresh);
  root.addEventListener('inkaa-motion', refresh);
  resize();
}
