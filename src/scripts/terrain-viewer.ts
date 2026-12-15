import { compact } from './quality';
import { createPainter } from './illustration-painter';
export function mountTerrain(root: HTMLElement, signal: AbortSignal) {
  const canvas = root.querySelector('canvas')!;
  const status = root.querySelector<HTMLElement>('output')!;
  const paint = createPainter(canvas, signal, (frame) => {
    if (frame.kind !== 'terrain') return;
    const heading = ((Math.round(frame.yaw) % 360) + 360) % 360;
    const label = String(heading).padStart(3, '0') + '° / ' + Math.round(frame.elevation) + '°';
    if (status.textContent !== label) status.textContent = label;
    if (!root.classList.contains('interactive')) {
      root.classList.add('interactive');
      canvas.hidden = false;
    }
  });
  if (!paint) return;
  const stage = canvas.parentElement!;
  let width = 0,
    height = 0;
  const controls = root.querySelector<HTMLElement>('.terrain-controls')!;
  const plan = controls.querySelector<HTMLButtonElement>('[data-view=plan]')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let yaw = 45,
    elevation = 29,
    toYaw = yaw,
    toElevation = elevation,
    last = 0,
    frame = 0;
  let pointer: number | undefined,
    startX = 0,
    startY = 0,
    initialYaw = 0,
    initialElevation = 0;
  let orbitStart = yaw;
  const clamp = (t: number) => Math.max(16, Math.min(68, t));
  function render(now: number) {
    frame = 0;
    const k = motion.matches
      ? 1
      : 1 - Math.exp(-Math.min(64, Math.max(1, now - last)) / (pointer === undefined ? 99 : 36));
    last = now;
    yaw += (toYaw - yaw) * k;
    elevation += (toElevation - elevation) * k;
    if (Math.abs(yaw - toYaw) < 0.09) yaw = toYaw;
    if (Math.abs(elevation - toElevation) < 0.09) elevation = toElevation;
    if (width && height) paint!({ kind: 'terrain', width, height, yaw, elevation });
    if (yaw !== toYaw || elevation !== toElevation) frame = requestAnimationFrame(render);
  }
  function update() {
    plan.setAttribute('aria-pressed', String(toElevation === 68));
    if (Math.abs(toYaw - orbitStart) >= 359.8) {
      document.dispatchEvent(new Event('tara-orbit'));
      orbitStart = toYaw;
    }
    if (!frame) {
      last = performance.now() - 14;
      frame = requestAnimationFrame(render);
    }
  }
  function resize() {
    const ratio = (Math.min(compact() ? 1.25 : 2, devicePixelRatio) * stage.clientWidth) / 640;
    if (!ratio) return;
    const w = Math.round(640 * ratio),
      h = Math.round(500 * ratio);
    if (w === width && h === height) return;
    width = w;
    height = h;
    update();
  }
  function change(action: string) {
    if (action === 'reset') {
      toYaw = 45 + 360 * Math.round((yaw - 45) / 360);
      orbitStart = toYaw;
      toElevation = 29;
    }
    if (action === 'left') toYaw -= 30;
    if (action === 'right') toYaw += 30;
    if (action === 'up') toElevation = clamp(toElevation + 8);
    if (action === 'down') toElevation = clamp(toElevation - 8);
    if (action === 'plan') toElevation = toElevation === 68 ? 29 : 68;
    update();
  }
  controls.addEventListener('click', (e) => {
    const button = (e.target as Element).closest('button');
    if (button?.dataset.view) change(button.dataset.view);
  });
  canvas.addEventListener('keydown', (e) => {
    const keys: Record<string, string> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
      Home: 'reset',
    };
    if (!keys[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    change(keys[e.key]);
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    startX = e.clientX;
    startY = e.clientY;
    initialYaw = toYaw;
    initialElevation = toElevation;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (pointer !== e.pointerId) return;
    toYaw = initialYaw + ((e.clientX - startX) * 280) / canvas.clientWidth;
    toElevation = clamp(initialElevation + ((startY - e.clientY) * 90) / canvas.clientHeight);
    update();
  });
  canvas.addEventListener('lostpointercapture', () => {
    pointer = undefined;
  });
  controls.hidden = false;
  resize();
  window.addEventListener('inkaa:detail', resize, { signal });
  const sizes = new ResizeObserver(resize);
  sizes.observe(stage);
  signal.addEventListener('abort', () => {
    sizes.disconnect();
    cancelAnimationFrame(frame);
  });
}
