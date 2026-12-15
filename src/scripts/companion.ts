import { bringTara } from './tara';
const moods: Record<string, string> = {
  land: 'hello',
  sky: 'joy',
  water: 'awe',
  space: 'stars',
  underground: 'sleep',
};
// Offsets are relative to the perch width. Reserve space for the wings,
// suit boots and drill without moving the face out of reach on phones.
const poses: Record<string, { scale: number; lift: number; tilt: number }> = {
  land: { scale: 0.97, lift: 0.085, tilt: -3 },
  sky: { scale: 0.68, lift: -0.025, tilt: -7 },
  water: { scale: 0.88, lift: 0, tilt: -8 },
  space: { scale: 0.75, lift: -0.125, tilt: -8 },
  underground: { scale: 0.79, lift: 0.14, tilt: -5 },
};

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
type Stop = { x: number; y: number; size: number; face: string; angle: number };

export function startCompanion(
  hero: HTMLElement | null,
  still: () => boolean,
  signal: AbortSignal
) {
  const bot = document.querySelector<HTMLButtonElement>('.companion')!;
  const body = bot.querySelector<SVGSVGElement>('svg')!;
  const perch = document.querySelector<HTMLElement>('.perch')!;

  const mail = document.querySelector<HTMLElement>('.mail-perch');
  const head = document.querySelector<HTMLElement>('.page-head');
  const perchInner = document.querySelector<HTMLElement>('.chapter-perch');
  const act = document.body.dataset.act;
  const pageMood = document.body.dataset.face || 'hello';
  const domainGear = (
    {
      leap: 'land',
      bank: 'sky',
      dive: 'water',
      orbit: 'space',
      burrow: 'underground',
      dawn: 'alpine',
    } as Record<string, string>
  )[act ?? ''];
  const crossing = document.querySelector<HTMLElement>('.crossing');
  const panel = document.querySelector<HTMLElement>('.panorama')!;
  const world = document.querySelector<HTMLElement>('.world')!;
  const mountain = document.querySelector<HTMLElement>('.relief')!;
  const architecture = document.querySelector<HTMLElement>('.architecture .plate')!;
  const end = document.querySelector<HTMLElement>('.closing .wrap img')!;
  const shore = document.querySelector<HTMLElement>('.shore')!;
  // Keep the travelling button clear of reading and interaction areas.
  const obstacles = Array.from(
    document.querySelectorAll<HTMLElement>(
      'main a,main button:not(.companion),main p,main h1,main h2,main h3,main li,main input,main textarea,main label,main .label,.scope,footer a'
    )
  );
  // Keep a margin around the viewport for the next few frames. Large
  // jumps (anchors, history, or fast flicks) can outrun the observer,
  // so use the complete list for that frame.
  const margin = 400;
  const nearby = new Set<Element>();
  let checkedY = NaN;
  const proximity = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
      }
    },
    { rootMargin: margin + 'px 0px' }
  );
  for (const obstacle of obstacles) proximity.observe(obstacle);

  // Ordinary copy moves exactly with the document. Measure it once when
  // needed, then translate the viewport instead of remeasuring each link.
  // Sticky areas, hover effects and entrance animations still need live bounds.
  const dynamic = new Set<Element>(
    obstacles.filter((el) =>
      el.closest(
        '.panorama,.plate-stack,.field-index,.field-depths > div:first-child,.mission > div:first-child,.field-machine,.disciplines .plate,.scope,.magnetic,.action,[data-reveal],.folio-title'
      )
    )
  );
  if (end) dynamic.add(end);
  type Box = { left: number; right: number; top: number; bottom: number };
  const boxes = new Map<Element, Box>();
  function bounds(el: Element, y: number) {
    const stored = boxes.get(el);
    if (stored) return stored;
    const r = el.getBoundingClientRect();
    const box = { left: r.left, right: r.right, top: r.top + y, bottom: r.bottom + y };
    if (!dynamic.has(el) && r.width && r.height) boxes.set(el, box);
    return box;
  }

  const steps = Array.from(document.querySelectorAll<HTMLElement>('[data-domain-step]'));
  const chapter = document.querySelector<HTMLElement>('#domains .wrap > .label')!;
  const apps = document
    .querySelector<HTMLElement>('.use-cases')
    ?.parentElement?.querySelector<HTMLElement>('.label');
  // One focusable SVG travels from the pinned opening to the other chapters.
  if (hero?.contains(bot)) hero.after(bot);
  bot.classList.add('travelling');
  bot.disabled = false;
  let fraction = 0,
    bank = 0,
    scene = 'land',
    scheduled = 0;
  let lastTime = 0;
  let pose: Stop | undefined;
  let dirty = true;
  let aim: Stop;
  const express = bringTara(bot, still);
  const water = document.querySelector<HTMLElement>('.lake')!;
  const estuary = water.closest<HTMLElement>('.estuary')!;
  let peek: HTMLElement | undefined;
  let peekTimer = 0;
  let plunge = 0;
  let splashed = false;
  let drift = 0,
    scrollTime = 0,
    scrollTop = scrollY;
  const interesting =
    '.field-photo,.field-depths>div:first-child,.field-summit,.field-overlook,.field-machine,.scope,.atlas a,.plate,.relief,.world,.study,.mission img,.story img';
  function investigate(e: Event) {
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>(interesting) : null;
    if (!el || still() || !el.closest('main') || el === peek) return;
    if (e instanceof PointerEvent && e.pointerType === 'touch' && e.type === 'pointerover') return;
    // A chapter index can sit over its landscape. Approach from a free
    // corner without covering the link currently under the pointer.
    peek = el;
    clearTimeout(peekTimer);
    peekTimer = window.setTimeout(() => {
      peek = undefined;
      schedule();
    }, 1600);
    schedule();
  }
  for (const name of ['pointerover', 'pointerdown', 'focusin'])
    document.addEventListener(name, investigate, { signal, passive: true });
  function scroll() {
    const time = performance.now();
    const speed = (scrollY - scrollTop) / Math.max(16, Math.min(90, time - scrollTime));
    if (!still() && Math.abs(scrollY - scrollTop) < innerHeight * 0.9)
      drift = Math.max(-1, Math.min(1, speed / 3));
    scrollTime = time;
    scrollTop = scrollY;
    schedule();
  }
  function surface() {
    plunge = 0;
    splashed = false;
    bot.style.removeProperty('clip-path');
    delete bot.dataset.farewell;
  }
  function destination(): Stop {
    const height = innerHeight;
    const y = scrollY;
    const wide = innerWidth > 760;
    const flight = !!hero && panel.getBoundingClientRect().top >= -2 && !rootMenuOpen();
    const berth = perchInner?.getBoundingClientRect();
    const inPageHead = head && berth && berth.top + berth.height * 0.5 > (wide ? 156 : 121);
    const crossingBox = crossing?.getBoundingClientRect();
    const inPass =
      crossingBox && crossingBox.top < height * 0.55 && crossingBox.bottom > height * 0.55;

    const next = flight
      ? scene
      : !rootMenuOpen() && (inPageHead || inPass)
        ? domainGear
        : undefined;
    if (rootMenuOpen() && pose) return { ...pose };
    if (bot.dataset.flight !== next) {
      // Blend from the visible tilt into the next CSS animation. The neutral
      // end keyframe follows the new animation even while it is moving.
      const transform = pose && !still() ? getComputedStyle(body).transform : null;
      if (next) bot.dataset.flight = next;
      else delete bot.dataset.flight;
      if (transform)
        body.animate([{ transform, offset: 0 }], {
          duration: next === 'land' ? 300 : 235,
          easing: 'ease-in-out',
        });
    }
    const line = water.getBoundingClientRect();
    const atWater =
      line.top > Math.min(130, height * 0.3) &&
      line.top < height - Math.min(44, line.height * 0.35);
    if (
      atWater &&
      !still() &&
      !bot.matches(':focus-visible') &&
      document.documentElement.scrollHeight - window.scrollY - height < 45
    ) {
      if (!plunge) {
        plunge = performance.now();
        bot.dataset.farewell = 'wave';
      }
      const t = Math.max(0, performance.now() - plunge);
      const size = Math.min(104, innerWidth * 0.18, line.height * 1.45);
      const fall = clamp((t - 1050) / 500);
      if (t > 1050) bot.dataset.farewell = 'dive';
      return {
        x: line.left + line.width * 0.69,
        y: line.top - size * (0.55 + Math.sin(fall * Math.PI) * 0.35 - fall * fall * 1.45),
        size,
        face: t < 600 ? 'love' : 'wink',
        angle: Math.sin(t / 105) * 10 * (1 - fall),
      };
    }
    if (plunge) surface();
    if (peek && !flight && !still()) {
      const b = peek.getBoundingClientRect();
      if (b.height > 68 && b.width > 88 && b.top < height - 80 && b.bottom > 155) {
        const size = wide ? 88 : 62;
        const right = b.left + b.width * 0.5 < innerWidth * 0.55;
        return {
          x: right ? b.right - size * 0.59 : b.left + size * 0.59,
          y: Math.max(138, Math.min(height - 62, b.top + b.height * 0.25)),
          size,
          angle: right ? 18 : -18,
          face: 'awe',
        };
      }
    }
    let aim: Stop;
    if (!hero) {
      const place = mail?.getBoundingClientRect();
      if (place && place.top > 70 && place.bottom < height + 32) {
        return {
          x: place.left + place.width * 0.5,
          y: place.top + place.height * 0.53,
          size: place.width,
          face: pageMood,
          angle: 6,
        };
      }
      if (inPageHead && berth) {
        const offset = domainGear && poses[domainGear];
        return {
          x: berth.left + berth.width * 0.5,
          y: berth.top + berth.height * 0.5 + berth.width * (offset ? offset.lift : 0),
          size: berth.width * (offset ? offset.scale : 1),
          face: head?.dataset.found === 'true' ? 'stars' : pageMood,
          angle: still() ? 0 : offset ? offset.tilt : act === 'lost' ? 8 : -6,
        };
      }
      if (inPass && crossingBox) {
        const progress = clamp((height * 0.5 - crossingBox.top) / crossingBox.height);
        const part = Math.min(2, Math.floor(progress * 3));
        return {
          x: innerWidth * (wide ? 0.77 + Math.sin(progress * 6.28) * 0.055 : 0.75),
          y: height * (wide ? 0.51 - Math.sin(progress * 3.14) * 0.15 : 0.23),
          size: wide ? Math.min(innerWidth * 0.18, 220) : Math.min(96, innerWidth * 0.25),
          face: ['awe', 'think', 'hello'][part],
          angle: still() ? 0 : Math.sin(progress * 8) * 10,
        };
      }
      const size = wide ? 82 : 58;
      aim = { x: innerWidth - size * 0.76, y: height - 86, size, face: pageMood, angle: -7 };
    } else {
      const anchor = perch.getBoundingClientRect();
      const outfit = poses[scene];
      const span =
        scene === 'sky'
          ? Math.min(anchor.width * outfit.scale, (innerWidth - 128) / 1.98)
          : anchor.width * outfit.scale;
      const start: Stop = {
        x: anchor.left + anchor.width * (0.5 + fraction),
        y: anchor.top + anchor.height * 0.5 + anchor.width * (outfit.lift - bank * 0.12),
        size: Math.max(48, span) * (1 - 0.105 * Math.abs(bank)),
        face: moods[scene],
        angle: still() ? 0 : outfit.tilt + bank * 12,
      };
      if (flight) return start;
      aim = start;
      const stops = [start];
      const mid = height * 0.54;
      const add = (
        el: Element,
        x: number,
        fractionY: number,
        size: number,
        face: string,
        angle: number,
        dx = 0,
        dy = 0
      ) => {
        // The path uses only the two stops on either side of the midpoint.
        if (stops[stops.length - 1].y >= mid) return;
        const box = bounds(el, y);
        stops.push({
          x: box.left + (box.right - box.left) * x + dx,
          y: box.top - y + (box.bottom - box.top) * fractionY + dy,
          size,
          face,
          angle,
        });
      };
      add(world, 0.5, 0.5, wide ? 138 : 96, 'awe', 8);
      add(chapter, 1, 0.5, 70, 'wink', -8, -36);
      for (const el of steps)
        add(
          el,
          1,
          0,
          wide ? 86 : 62,
          moods[el.dataset.domainStep!],
          8,
          wide ? -48 : -32,
          wide ? 56 : 24
        );
      add(architecture, 0.52, 0.18, wide ? 105 : 74, 'think', -8);
      add(mountain, 0.89, 0.12, wide ? 100 : 68, 'stars', 7);
      if (apps) add(apps, 1, 0.5, 68, 'joy', -7, -36);
      add(end, 0.5, 0.5, 82, 'love', 4);
      add(
        shore,
        wide ? 0.31 : 0.23,
        wide ? 0.31 : 0.36,
        Math.min(112, innerWidth * 0.14),
        'wink',
        -9
      );
      const next = stops.findIndex((s) => s.y >= mid);
      if (next < 0) aim = stops[stops.length - 1];
      else if (next > 0) {
        const previous = stops[next - 1],
          to = stops[next];
        const t = clamp((mid - previous.y) / Math.max(1, to.y - previous.y));
        // Follow each landmark, taking a short curved flight between them.
        const f = clamp((t - 0.22) / 0.56);
        const ease = f * f * (3 - 2 * f);
        const arc = Math.sin(Math.PI * ease);
        aim = {
          x: mix(previous.x, to.x, ease),
          y: mix(previous.y, to.y, ease) - arc * height * 0.13,
          size: Math.max(54, mix(previous.size, to.size, ease) * (1 - 0.43 * arc)),
          angle: mix(previous.angle, to.angle, ease) + arc * 24,
          face: f < 0.5 ? previous.face : to.face,
        };
      }
    }
    // Find a nearby open landing spot without making the character disappear.
    const w = innerWidth;
    const minY = wide ? 122 : 101;
    aim.y = Math.min(height - 46, Math.max(minY, aim.y));
    const candidates = Math.abs(y - checkedY) < margin && nearby.size ? nearby : obstacles;
    checkedY = y;
    const rects: Box[] = [];
    for (const el of candidates) {
      const rect = bounds(el, y);
      if (rect.right > rect.left && rect.bottom >= y && rect.top <= y + height) rects.push(rect);
    }
    const clear = (x: number, cy: number, r: number) =>
      !rects.some(
        (box) =>
          box.left < x + r && box.right > x - r && box.top < cy + y + r && box.bottom > cy + y - r
      );
    if (!clear(aim.x, aim.y, aim.size * 0.48)) {
      const right = w - 33;
      let best = Infinity,
        landing = { x: right, y: minY };
      for (let y = minY; y < height - 32; y += 24) {
        for (const x of [right, w * 0.72, w * 0.28, 33]) {
          const cost = Math.hypot(x - aim.x, y - aim.y);
          if (cost < best && clear(x, y, 28)) {
            best = cost;
            landing = { x, y };
          }
        }
      }
      aim = { ...aim, ...landing, size: 54 };
    }

    return aim;
  }
  function rootMenuOpen() {
    return document.documentElement.classList.contains('nav-drawer-open');
  }
  function draw(now: number) {
    scheduled = 0;
    if (dirty) {
      aim = destination();
      if (!rootMenuOpen() && !hero)
        aim.y = Math.max(Math.min(innerHeight * 0.3, innerWidth > 760 ? 115 : 96), aim.y);
      dirty = false;
    }
    const dt = Math.min(75, Math.max(1, now - lastTime));
    lastTime = now;
    if (!pose || still()) pose = { ...aim };
    const smooth = 1 - Math.exp(-dt / 105);
    let moving = false;
    for (const key of ['x', 'y', 'size', 'angle'] as const) {
      if (Math.abs(aim[key] - pose[key]) < 0.09) pose[key] = aim[key];
      else {
        pose[key] += smooth * (aim[key] - pose[key]);
        moving = true;
      }
    }

    // A small bank settles after a sudden stop. Keep the pinned hero on
    // its own flight track and the landing aligned with the waterline.
    if (still() || plunge || bot.dataset.flight) drift = 0;
    const age = now - scrollTime;
    const bankOffset = drift * Math.exp(-Math.max(0, age) / 190) * Math.cos(age / 102);
    if (Math.abs(drift) > 0.02 && age < 750) moving = true;
    if (plunge) {
      const elapsed = now - plunge;
      if (elapsed < 2100) {
        dirty = true;
        moving = true;
      }
      const depth = pose.y - water.getBoundingClientRect().top;
      if (elapsed > 1150 && depth > -pose.size * 0.42) {
        if (!splashed) {
          splashed = true;
          estuary.dispatchEvent(new Event('tara:splash'));
        }
        bot.style.clipPath = 'inset(0 0 ' + 100 * clamp(0.5 + depth / (pose.size * 0.86)) + '% 0)';
        if (depth >= pose.size * 0.45) bot.dataset.farewell = 'submerged';
      }
    }
    const x = Math.max(pose.size * 0.49, Math.min(pose.x, innerWidth - pose.size * 0.49));
    bot.style.transform =
      'translate3d(' +
      x +
      'px,' +
      (pose.y + bankOffset * 9) +
      'px,0) translate(-50%,-50%) rotate(' +
      (pose.angle + bankOffset * 13) +
      'deg) scale(' +
      pose.size / 280 +
      ')';
    express(aim.face, x, pose.y);
    if (moving) scheduled = requestAnimationFrame(draw);
  }
  function schedule() {
    dirty = true;
    if (!scheduled) scheduled = requestAnimationFrame(draw);
  }
  let drawer = rootMenuOpen();
  const changes = new MutationObserver(() => {
    if (rootMenuOpen() === drawer) return;
    drawer = !drawer;
    remeasure();
  });
  changes.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  if (!hero) draw(performance.now());
  function remeasure() {
    boxes.clear();
    schedule();
  }
  window.addEventListener('pageshow', remeasure, { signal });
  document.fonts.addEventListener('loadingdone', remeasure, { signal });
  document.addEventListener('chapter-change', schedule, { signal });
  window.addEventListener('scroll', scroll, { passive: true, signal });
  window.addEventListener('resize', remeasure, { signal });
  bot.addEventListener('focus', schedule, { signal });
  const size = new ResizeObserver(remeasure);
  size.observe(document.body);
  signal.addEventListener('abort', () => {
    surface();
    size.disconnect();
    changes.disconnect();
    proximity.disconnect();
    clearTimeout(peekTimer);
    cancelAnimationFrame(scheduled);
  });
  return (x: number, arc: number, kind: string) => {
    fraction = x;
    bank = arc;
    scene = kind;
    if (!pose) draw(performance.now());
    else schedule();
  };
}
