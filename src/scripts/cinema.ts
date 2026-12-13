import { startCompanion } from './companion';
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => root.classList.contains('still') || reduced.matches;
function startReel(hero: HTMLElement) {
  const stage = hero.querySelector<HTMLElement>('.panorama')!;
  const film = hero.querySelector<HTMLElement>('.film')!;
  const titles = Array.from(hero.querySelectorAll<HTMLElement>('h1,.scene-title'));
  const move = startCompanion(hero, still);
  const tide = hero.querySelector<HTMLElement>('.tide')!;
  let markers: { x: number; w: number }[] = [];
  let velocity = 0;
  const counter = hero.querySelector<HTMLElement>('[data-frame-number]')!;
  const buttons = Array.from(hero.querySelectorAll<HTMLButtonElement>('button[data-scene]'));
  const total = buttons.length;
  const wrap = (i: number) => ((i % total) + total) % total;
  const first = film.querySelector('picture')!;
  const pictures = new Map<number, HTMLPictureElement>([[0, first]]);
  const rail = hero.querySelector<HTMLElement>('.frames')!;
  rail.hidden = hero.querySelector<HTMLElement>('.frame-actions')!.hidden = false;

  // Keep the server-rendered first landscape and decode the others on demand.
  function landscape(i: number) {
    let picture = pictures.get(i);
    if (!picture) {
      // A fresh picture re-evaluates its source media query when switching back
      // to a previously detached landscape after an orientation change.
      picture = document.createElement('picture');
      picture.className = 'landscape';
      const source = document.createElement('source');
      source.media = '(max-width: 760px)';
      const src = '/scenes/' + buttons[i].dataset.scene;
      const img = new Image(1920, 1080);
      img.alt = '';
      source.srcset = src + '-sm.webp';
      picture.append(source, img);
      img.src = src + '.webp';
      pictures.set(i, picture);
    }
    return picture;
  }
  const stops = [0, -0.11, 0.1, -0.07, 0.06];
  let settle = 0;
  let rest: { segment: number; fraction: number; side: number } | undefined;

  let index = -1,
    position = 0,
    target = 0,
    origin = 0,
    distance = 0,
    start = 0,
    frame = 0,
    last = 0;

  function paint() {
    const left = Math.floor(position),
      fraction = position - left;
    const active = wrap(Math.round(position));
    const a = wrap(left),
      b = wrap(left + 1);
    const blend = fraction * fraction * (3 - 2 * fraction);
    const x = stops[a] + (stops[b] - stops[a]) * blend;
    const arc = Math.sin(position * Math.PI);
    const firstMark = markers[a],
      nextMark = markers[b];
    const markX = firstMark.x + (nextMark.x - firstMark.x) * blend;
    const markWidth = firstMark.w + (nextMark.w - firstMark.w) * blend;
    tide.style.transform = 'translateX(' + markX + 'px) scaleX(' + markWidth + ')';
    // Neighbouring frames slide at viewport speed. Their contents lag behind the crop.
    for (let i = 0; i < total; i++) {
      if (i !== a && (fraction === 0 || i !== b)) {
        pictures.get(i)?.remove();
        pictures.delete(i);
        if (i === 0) titles[0].style.opacity = '0';
        else titles[i].hidden = true;
        continue;
      }
      const delta = i === a ? -fraction : 1 - fraction;
      const pic = landscape(i);
      if (pic.parentElement !== film) film.append(pic);
      // A moving cross-fade keeps the backgrounds on compositor layers.
      pic.style.transform =
        'translate3d(' + delta * 24 + '%,0,0) scale(' + (1.02 + 0.48 * Math.abs(delta)) + ')';
      pic.style.opacity = String(1 - Math.abs(delta));
      const title = titles[i];
      title.hidden = false;
      title.style.opacity = String(Math.max(0, 1 - 2 * Math.abs(delta)));
      title.style.transform = 'translate3d(' + delta * 33 + '%,0,0)';
    }
    move(x, arc, buttons[active].dataset.scene!);
    if (index !== active) {
      index = active;
      hero.dataset.scene = buttons[index].dataset.scene!;

      counter.textContent = String(index + 1).padStart(2, '0');
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    }
  }
  function tick(now: number) {
    frame = 0;
    const dt = Math.max(0, Math.min(110, now - last));
    last = now;
    if (position !== target) {
      // Closed-form critically damped spring. Keep velocity when the user reverses.
      const rate = 0.016,
        decay = Math.exp(-rate * dt);
      const offset = position - target,
        impulse = velocity + rate * offset;
      position = target + (offset + impulse * dt) * decay;
      velocity = (velocity - impulse * rate * dt) * decay;
      if (Math.abs(target - position) < 0.001 && Math.abs(velocity) < 0.00005) {
        position = target;
        velocity = 0;
      }
      paint();
    }
    if (position !== target) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (document.hidden || still()) return;
    if (position !== target) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function select(i: number) {
    clearTimeout(settle);
    rest = undefined;
    const dest = wrap(i);
    // Shortest path around the circular strip, even across Underground / Land.
    let shift = dest - wrap(Math.round(target));
    if (Math.abs(shift) > total / 2) shift -= Math.sign(shift) * total;
    target = Math.round(target) + shift;
    const step = distance
      ? Math.max(0, Math.min(total - 1, Math.round((scrollY - start) / distance)))
      : 0;
    origin = target - step;
    if (still()) {
      position = target;
      paint();
    } else if (step > 0 || scrollY > start)
      window.scrollTo({ top: start + step * distance, behavior: 'instant' });
    wake();
  }
  function scrub() {
    if (!distance || still()) return;
    const t = Math.min(total - 1, Math.max(0, (scrollY - start) / distance));
    const segment = Math.floor(t);
    const f = Math.min(1, Math.max(0, (t - segment - 0.09) / 0.82));
    if (rest && (rest.segment !== segment || f === 0 || f === 1)) rest = undefined;
    // Resume from the last resting position without jumping back to a partial frame.
    const fraction = rest
      ? rest.side === 0
        ? Math.max(0, (f - rest.fraction) / (1 - rest.fraction))
        : Math.min(1, f / rest.fraction)
      : f;
    target = origin + segment + fraction * fraction * (3 - 2 * fraction);
    // Finish the nearest panel when input stops, without moving the page.
    clearTimeout(settle);
    if (f > 0 && f < 1)
      settle = window.setTimeout(() => {
        target = origin + segment + Math.round(f);
        rest = { segment, fraction: f, side: Math.round(f) };
        if (!frame) wake();
      }, 240);
    if (!frame) wake();
  }
  function measure() {
    clearTimeout(settle);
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
      origin = position = target = Math.round(target);
    }
    if (!distance) {
      position = target;
      velocity = 0;
    }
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
  void document.fonts.ready.then(measure);
  let down: Touch | undefined;
  stage.addEventListener(
    'touchstart',
    (e) => {
      down = e.touches.length === 1 ? e.touches[0] : undefined;
    },
    { passive: true }
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      if (!down) return;
      const dx = e.changedTouches[0].clientX - down.clientX,
        dy = e.changedTouches[0].clientY - down.clientY;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.8) select(index - Math.sign(dx));
      down = undefined;
    },
    { passive: true }
  );
  window.addEventListener('scroll', scrub, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  document.addEventListener('visibilitychange', wake);
  root.addEventListener('inkaa-motion', measure);
  measure();
}

function startWorld(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const count = canvas.clientWidth < 460 ? 1450 : 2900;
  const points = Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * i + 1) / count,
      r = Math.sqrt(1 - y * y),
      a = 2.39996323 * i;
    return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
  });
  let angle = 0,
    last = 0,
    frame = 0,
    tilt = 0.28,
    target = 0.28,
    visible = false;
  const parent = canvas.parentElement!;
  function resize() {
    canvas.width = canvas.height = Math.round(
      Math.min(canvas.clientWidth * devicePixelRatio, 1250)
    );
  }
  function animate(now: number) {
    if (!visible || document.hidden || still()) return;
    if (now - last > 30) {
      angle += Math.min(now - last, 65) * 0.00024;
      last = now;
      tilt += (target - tilt) * 0.075;
      const width = canvas.width,
        r = width * 0.399;
      const progress = Math.min(
        1,
        Math.max(
          0,
          (innerHeight - parent.getBoundingClientRect().top) / (innerHeight + parent.clientHeight)
        )
      );
      const rotation = angle + progress * 2.4;
      const c = Math.cos(rotation),
        s = Math.sin(rotation),
        v = Math.cos(tilt),
        u = Math.sin(tilt);
      ctx.clearRect(0, 0, width, width);
      ctx.fillStyle = '#101D2C';
      for (const [x, y, z] of points) {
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
      parent.classList.add('painted');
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
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    refresh();
  }).observe(canvas);
  root.addEventListener('inkaa-motion', refresh);
  document.addEventListener('visibilitychange', refresh);
  resize();
}
const hero = document.querySelector<HTMLElement>('.hero');
if (hero) startReel(hero);
const cloud = document.querySelector<HTMLCanvasElement>('[data-cloud]');
if (cloud) startWorld(cloud);
const rail = document.querySelector<HTMLElement>('.rail>div');
function scrollPosition() {
  if (rail)
    rail.style.transform = 'scaleY(' + scrollY / Math.max(root.scrollHeight - innerHeight, 1) + ')';
}
window.addEventListener('scroll', scrollPosition, { passive: true });
window.addEventListener('pageshow', scrollPosition);
root.addEventListener('inkaa-motion', scrollPosition);
scrollPosition();
