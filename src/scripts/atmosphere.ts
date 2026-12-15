import { compact } from './quality';

// The same progress drives both directions. Each seam is a short-lived
// environment drawn behind the typography, never a layer over the domain photos.
export function createAtmosphere(film: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'weather';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  const ivory = '#F4F2EC';
  const ink = '#101D2C';
  let width = 0,
    height = 0;
  const seeds = Array.from({ length: 124 }, (_, i) => ({
    x: (i * 0.618034) % 1,
    y: (i * 0.38253) % 1,
    depth: 0.13 + (0.87 * ((i * 47) % 113)) / 113,
  }));
  function render(edge: number, t: number) {
    if (!ctx) return;
    if (!t) {
      if (canvas.isConnected) {
        canvas.remove();
        canvas.width = canvas.height = 0;
        width = height = 0;
      }
      return;
    }
    if (!canvas.isConnected) film.after(canvas);
    if (!width) {
      const ratio = Math.min(1, (compact() ? 640 : 1440) / Math.max(innerWidth, innerHeight));
      canvas.width = width = Math.round(innerWidth * ratio);
      canvas.height = height = Math.round(innerHeight * ratio);
    }
    const w = width,
      h = height;
    const pulse = Math.sin(t * Math.PI);
    const center = w * (0.75 - 0.21 * t);
    const horizon =
      h * (edge === 1 ? 1.15 - 1.28 * t : edge === 0 ? 0.36 + 0.46 * t : 0.78 - 0.37 * t);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = pulse;
    if (edge === 0 || edge === 4) {
      // Low layers of mist rise across the peaks.
      ctx.translate(center, horizon);
      ctx.scale(1, 0.19);
      for (let i = 0; i < 5; i++) {
        const x = w * (Math.sin(i * 7) * 0.47 - t * 0.13);
        const y = h * Math.cos(i * 4) * 0.45;
        const mist = ctx.createRadialGradient(x, y, 0, x, y, w * 0.62);
        mist.addColorStop(0, '#f4f2ec88');
        mist.addColorStop(1, '#f4f2ec00');
        ctx.fillStyle = mist;
        ctx.fillRect(x - w * 0.63, y - w * 0.63, w * 1.26, w * 1.26);
      }
    } else if (edge === 1) {
      // The camera crosses a rolling surface. Suspended droplets follow below.
      const water = ctx.createLinearGradient(0, horizon - h * 0.08, 0, horizon + h * 0.27);
      water.addColorStop(0, '#f4f2ece8');
      water.addColorStop(0.32, '#f4f2ec52');
      water.addColorStop(1, '#101d2cc4');
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const x = i / 96;
        const y =
          horizon +
          h *
            (0.053 * Math.sin(x * 7 + t * 5) +
              0.009 * Math.cos(x * 22 - t * 11) +
              0.004 * Math.sin(x * 76));
        ctx.lineTo(x * w, y);
      }
      ctx.strokeStyle = ivory;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.lineTo(w, h * 1.3);
      ctx.lineTo(0, h * 1.3);
      ctx.fillStyle = water;
      ctx.fill();
    } else if (edge === 2) {
      // Bubbles contract to stars above the curved edge of the atmosphere.
      const r = Math.max(w, h) * 1.18,
        y = horizon + r;
      const rim = ctx.createRadialGradient(center, y, r * 0.72, center, y, r * 1.09);
      rim.addColorStop(0, '#101d2c11');
      rim.addColorStop(0.64, '#101d2c77');
      rim.addColorStop(0.751, '#f4f2ecee');
      rim.addColorStop(0.76, '#f4f2ec55');
      rim.addColorStop(1, '#f4f2ec00');
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Successive ridges turn the orbital horizon into the roof of a cavern.
      ctx.fillStyle = ink;
      for (let j = 0; j < 3; j++) {
        ctx.globalAlpha = pulse * (0.54 - j * 0.08);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (let i = 0; i <= 40; i++) {
          ctx.lineTo(
            (w * i) / 40,
            h * (t * 0.94 - j * 0.12 + 0.11 * Math.cos(0.31 * i + j) + 0.025 * Math.sin(i * 18))
          );
        }
        ctx.lineTo(w, 0);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.strokeStyle = ctx.fillStyle = ivory;
    const count = compact() ? 46 : seeds.length;
    for (let i = 0; i < count; i++) {
      const p = seeds[i];
      const x = w * ((p.x + 1 - t * 0.23 * p.depth) % 1),
        y = h * ((p.y + 1 - t * 0.48 * p.depth) % 1);
      const bubble = edge === 1 || edge === 2;
      if (edge === 1 && y < horizon) continue;
      const size = p.depth * (bubble ? 1.2 + (edge === 1 ? t : 1 - t) * 8 : 1.9);
      ctx.globalAlpha = pulse * p.depth * (bubble ? 0.83 : 0.61);
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      if (bubble && size > 2) ctx.stroke();
      else ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  return render;
}
