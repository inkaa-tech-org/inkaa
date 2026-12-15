import { createPainter } from './illustration-painter';
import { watchPhoto } from './images';
import { createAtmosphere } from './atmosphere';
import { compact } from './quality';
import { bindSceneInput } from './scene-input';
import { startCompanion } from './companion';
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => root.classList.contains('still') || reduced.matches;
// Bind the gesture recogniser exactly once, including through back/forward.
let syncInput: (() => void) | undefined;
let reel: { step: () => number | null; select: (i: number) => void } | undefined;
function startReel(hero: HTMLElement, signal: AbortSignal) {
  const stage = hero.querySelector<HTMLElement>('.panorama')!;
  const film = hero.querySelector<HTMLElement>('.film')!;
  const weather = createAtmosphere(film);
  const titles = Array.from(hero.querySelectorAll<HTMLElement>('h1,.scene-title'));
  const move = startCompanion(hero, still, signal);
  const tide = hero.querySelector<HTMLElement>('.tide')!;
  let markers: { x: number; w: number }[] = [];

  const counter = hero.querySelector<HTMLElement>('[data-frame-number]')!;
  const buttons = Array.from(hero.querySelectorAll<HTMLButtonElement>('button[data-scene]'));
  const total = buttons.length;
  const wrap = (i: number) => ((i % total) + total) % total;
  const first = film.querySelector('picture')!;
  const pictures = new Map<number, HTMLPictureElement>([[0, first]]);
  const phone = matchMedia('(max-width: 760px)');
  const rail = hero.querySelector<HTMLElement>('.frames')!;
  rail.hidden = hero.querySelector<HTMLElement>('.frame-actions')!.hidden = false;

  // Keep the decoded neighbours for quick reversals. A slow network must
  // never block the scroll spring, titles, controls or tara.
  let backdrop = first;
  watchPhoto(first.querySelector('img')!, signal, renderFilm);
  function landscape(i: number) {
    let picture = pictures.get(i);
    // Detached pictures can retain the old media selection after rotation.
    // Recreate only the stale rendition and keep the painted frame during decode.
    if (picture && !picture.isConnected && picture.querySelector('source')) {
      const url = picture.querySelector('img')!.currentSrc;
      if (url && url.endsWith('-sm.webp') !== phone.matches) picture = undefined;
    }
    if (!picture) {
      picture = document.createElement('picture');
      picture.className = 'landscape';
      const source = document.createElement('source');
      source.media = phone.media;
      const src = '/scenes/' + buttons[i].dataset.scene;
      const img = new Image(1920, 1080);
      img.alt = '';
      source.srcset = src + '-sm.webp';
      picture.append(source, img);
      img.src = src + '.webp';
      pictures.set(i, picture);
      watchPhoto(img, signal, renderFilm);
    }
    return picture;
  }
  const stops = [0, 0.012, 0.055, -0.04, 0.04];
  let index = -1,
    position = 0,
    target = 0,
    velocity = 0,
    distance = 0,
    start = 0,
    frame = 0,
    last = 0;

  function renderFilm() {
    const left = Math.floor(position);
    const fraction = position - left;
    const a = wrap(left);
    const lower = landscape(a);
    const upper = fraction ? landscape(wrap(left + 1)) : null;
    const aReady = lower.dataset.image === 'ready';
    const bReady = upper?.dataset.image === 'ready';
    // Only the upper picture fades. Fading both lets the empty page show through.
    if (aReady || bReady) backdrop = bReady && (!aReady || fraction > 0.5) ? upper! : lower;
    const base = aReady ? lower : backdrop;
    const front = aReady && bReady ? upper : null;
    const shift = a === 0 ? -10 : a === 1 ? 14 : a === 2 ? -14 : 9;
    function place(pic: HTMLPictureElement, delta: number, opacity: number, level: string) {
      if (pic.parentElement !== film) film.append(pic);
      pic.style.zIndex = level;
      pic.style.opacity = String(opacity);
      pic.style.transform =
        'translate3d(' +
        delta * 24 +
        '%,' +
        delta * shift +
        '%,0) scale(' +
        (1.02 + 0.48 * Math.abs(delta)) +
        ')';
    }
    place(base, front ? -fraction : 0, 1, '0');
    if (front) place(front, 1 - fraction, fraction, '1');
    for (const pic of pictures.values()) {
      if (pic !== base && pic !== front && pic.parentElement === film) pic.remove();
    }
  }

  function paint() {
    const left = Math.floor(position),
      fraction = position - left;
    const active = wrap(Math.round(position));
    const a = wrap(left),
      b = wrap(left + 1);
    weather(a, fraction);
    const blend = fraction * fraction * (3 - 2 * fraction);
    const x = stops[a] + (stops[b] - stops[a]) * blend;
    const arc = Math.sin(fraction * 2 * Math.PI) * 0.65;
    const firstMark = markers[a],
      nextMark = markers[b];
    const markX = firstMark.x + (nextMark.x - firstMark.x) * blend;
    const markWidth = firstMark.w + (nextMark.w - firstMark.w) * blend;
    tide.style.transform = 'translateX(' + markX + 'px) scaleX(' + markWidth + ')';
    renderFilm();
    for (let i = 0; i < total; i++) {
      if (i !== a && (fraction === 0 || i !== b)) {
        if (i === 0) titles[0].style.opacity = '0';
        else titles[i].hidden = true;
        continue;
      }
      const delta = i === a ? -fraction : 1 - fraction;
      const title = titles[i];
      title.hidden = false;
      title.style.opacity = String(Math.max(0, 1 - 2 * Math.abs(delta)));
      title.style.transform = 'translate3d(' + delta * 33 + '%,0,0)';
      const second = title.querySelector('em');
      if (second) second.style.translate = delta * 9 + '% ' + delta * 6 + '%';
    }
    move(x, arc, buttons[active].dataset.scene!);
    if (index !== active) {
      index = active;
      hero.dataset.scene = buttons[index].dataset.scene!;

      counter.textContent = String(index + 1).padStart(2, '0');
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    }
  }
  function animateTo(dest: number, direct = false) {
    if (target === dest && !still()) return;
    target = dest;
    if (still() || document.hidden) {
      position = target;
      velocity = 0;
      paint();
    } else if (direct && position !== target) {
      // The scroll event may run just before paint. Give the current frame
      // a small displacement and carry the velocity into the spring. Bound
      // it by the remaining distance so quick reversals cannot overshoot.
      const gap = target - position;
      const speed = Math.max(0.006, Math.sign(gap) * velocity);
      velocity = Math.sign(gap) * Math.min(speed, Math.abs(gap) * 0.014);
      position += velocity * 4;
      last = performance.now();
      paint();
    }
    wake();
  }
  function tick(now: number) {
    frame = 0;
    const dt = Math.min(80, Math.max(0, now - last));
    last = now;
    // Critically damped motion keeps its velocity when another swipe arrives.
    // Catch up faster over multiple slides, without restarting an easing curve.
    const offset = position - target;
    const rate = 0.017 + 0.004 * Math.min(1, Math.max(0, Math.abs(offset) - 1));
    const decay = Math.exp(-rate * dt);
    const impulse = velocity + rate * offset;
    position = target + (offset + impulse * dt) * decay;
    velocity = (velocity - rate * impulse * dt) * decay;
    if (Math.abs(position - target) < 0.004 && Math.abs(velocity) < 0.00006) {
      position = target;
      velocity = 0;
    }
    paint();
    if (position !== target && !document.hidden && !still()) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (!frame && position !== target && !document.hidden && !still()) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function select(i: number) {
    // Rebase only for an explicit wrap at an end. Consecutive forward
    // gestures must never take the shorter backwards path through Land.
    const dest = wrap(i);
    position += dest - i;
    animateTo(dest, true);
    if (distance) window.scrollTo({ top: start + dest * distance, behavior: 'instant' });
  }
  const stepAtScroll = () =>
    Math.max(0, Math.min(total - 1, Math.round((scrollY - start) / distance)));
  function scrub() {
    if (distance && !still()) animateTo(stepAtScroll());
  }
  const step = () => {
    if (!distance || still() || scrollY < start - 2 || scrollY > start + distance * (total - 1) + 2)
      return null;
    return stepAtScroll();
  };
  reel = { step, select };
  if (!syncInput) {
    syncInput = bindSceneInput(
      () => reel?.step() ?? null,
      total,
      (i) => reel?.select(i)
    );
  }
  function measure() {
    markers = buttons.map((button) => ({ x: button.offsetLeft, w: button.offsetWidth }));
    const pinned = !still() && stage.offsetHeight <= innerHeight + 2;
    const oldDistance = distance;
    const oldStart = start;
    hero.classList.toggle('pinned', pinned);
    start = Math.round(hero.getBoundingClientRect().top + scrollY);
    distance = (hero.offsetHeight - stage.offsetHeight) / (total - 1);
    if (oldDistance && !distance) {
      if (scrollY > oldStart && scrollY < oldStart + oldDistance * (total - 1))
        window.scrollTo({ top: start, behavior: 'instant' });
      position = target;
    }
    if (!distance) {
      position = target;
      velocity = 0;
    }
    syncInput?.();
    paint();
    scrub();
    wake();
  }
  buttons.forEach((b, i) => b.addEventListener('click', () => select(i)));
  hero
    .querySelectorAll<HTMLButtonElement>('[data-direction]')
    .forEach((b) =>
      b.addEventListener('click', () => select(Math.round(target) + Number(b.dataset.direction)))
    );

  const sizing = new ResizeObserver(measure);
  sizing.observe(stage);
  sizing.observe(rail);
  void document.fonts.ready.then(() => {
    if (!signal.aborted) measure();
  });
  signal.addEventListener('abort', () => {
    reel = undefined;
    sizing.disconnect();
    cancelAnimationFrame(frame);
  });
  window.addEventListener('scroll', scrub, { passive: true, signal });
  window.addEventListener('resize', measure, { signal });
  window.addEventListener('pageshow', measure, { signal });
  document.addEventListener('visibilitychange', wake, { signal });
  root.addEventListener('inkaa-motion', measure, { signal });
  measure();
}

function startWorld(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const parent = canvas.parentElement!;
  const paint = createPainter(canvas, signal, () => {
    if (!still()) parent.classList.add('painted');
  });
  if (!paint) return;
  const count = canvas.clientWidth < 460 ? 1450 : 2900;
  let width = 0;
  let angle = 0,
    last = 0,
    frame = 0,
    tilt = 0.28,
    target = 0.28,
    visible = false;
  function resize() {
    width = Math.round(Math.min(canvas.clientWidth * devicePixelRatio, compact() ? 640 : 1250));
  }
  function animate(now: number) {
    if (!visible || document.hidden || still()) return;
    if (now - last > (compact() ? 42 : 30)) {
      angle += Math.min(now - last, 65) * 0.00024;
      last = now;
      tilt += (target - tilt) * 0.075;
      const progress = Math.min(
        1,
        Math.max(
          0,
          (innerHeight - parent.getBoundingClientRect().top) / (innerHeight + parent.clientHeight)
        )
      );
      const rotation = angle + progress * 2.4;
      if (width)
        paint!({
          kind: 'world',
          width,
          height: width,
          count,
          angle,
          rotation,
          tilt,
          stride: compact() ? 2 : 1,
        });
    }
    frame = requestAnimationFrame(animate);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (still()) parent.classList.remove('painted');
    else if (visible && !document.hidden) frame = requestAnimationFrame(animate);
  }
  parent.addEventListener('pointermove', (e) => {
    target = ((e.clientY - parent.getBoundingClientRect().top) / parent.clientHeight) * 1.7 - 0.55;
  });
  parent.addEventListener('pointerleave', () => {
    target = 0.28;
  });
  window.addEventListener('inkaa:detail', resize, { signal });
  const sizing = new ResizeObserver(resize);
  sizing.observe(canvas);
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    refresh();
  });
  visibility.observe(canvas);
  signal.addEventListener('abort', () => {
    visibility.disconnect();
    sizing.disconnect();
    cancelAnimationFrame(frame);
  });
  root.addEventListener('inkaa-motion', refresh, { signal });
  document.addEventListener('visibilitychange', refresh, { signal });
  resize();
}
export function startCinema(signal: AbortSignal) {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (hero) startReel(hero, signal);
  else startCompanion(null, still, signal);
  const cloud = document.querySelector<HTMLCanvasElement>('[data-cloud]');
  if (cloud) startWorld(cloud, signal);
  if (CSS.supports('animation-timeline: scroll(root)')) return;
  const rail = document.querySelector<HTMLElement>('.rail>div');
  if (!rail) return;
  function scrollPosition() {
    if (rail)
      rail.style.transform =
        'scaleY(' + scrollY / Math.max(root.scrollHeight - innerHeight, 1) + ')';
  }
  window.addEventListener('scroll', scrollPosition, { passive: true, signal });
  window.addEventListener('pageshow', scrollPosition, { signal });
  root.addEventListener('inkaa-motion', scrollPosition, { signal });
  scrollPosition();
}
