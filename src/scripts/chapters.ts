import { watchChapters } from './watch-chapters';
import { photoStack } from './images';
import { compact } from './quality';
import { flourish, perform } from './perform';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v: number) => Math.max(0, Math.min(1, v));

function atmosphere(stage: HTMLElement, anchor: HTMLElement, act: string, signal: AbortSignal) {
  const canvas = stage.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const plate = stage.querySelector<HTMLElement>('.slow-pan')!;
  const ridge = stage.querySelector<HTMLElement>('.high-pass');
  const snowy = act === 'dawn';
  const foreground = stage.querySelector<HTMLElement>('.set-piece');

  // The Domains montage has fixed masks. Its images follow the browser's
  // scroll timeline, even while the weather canvas is paused off screen.
  const compass = act === 'compass';
  const strips = stage.querySelectorAll<HTMLElement>('.strips:not(.compass)>div');
  let travel = 0;
  function resetCamera() {
    travel = 0;
    if (foreground) foreground.style.transform = '';
    strips.forEach((el) => (el.style.transform = ''));
  }
  const points = Array.from({ length: snowy ? 285 : act === 'lost' ? 190 : 82 }, (_, i) => ({
    x: (i * 0.618033) % 1,
    y: (i * i * 0.754877) % 1,
    depth: 0.18 + (0.82 * ((i * 37) % 59)) / 59,
  }));
  let w = 0,
    h = 0,
    cx = 0,
    cy = 0,
    unit = 0;
  let lastPaint = -Infinity;
  let visible = false,
    frame = 0,
    last = 0,
    trigger = -10000;
  let x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    sy = 0;
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || !ctx) return;
    frame = requestAnimationFrame(draw);
    const light = compact();
    const moving = Math.abs(dx - x) + Math.abs(dy - y) + Math.abs(sy - travel) > 0.0001;
    const paint = now - trigger < 1900 || now - lastPaint >= (light ? 48 : 32);
    if (!moving && !paint) return;
    const t = now / 1000;
    const k = 1 - Math.exp(-Math.min(80, now - last) / 165);
    last = now;
    x += (dx - x) * k;
    y += (dy - y) * k;
    travel += (sy - travel) * k;
    if (moving) {
      if (!compass) {
        plate.style.transform =
          'translate3d(' +
          x * 13 +
          'px,' +
          (y * 7 + travel * h * 0.13) +
          'px,0) scale(' +
          (1 + travel * 0.19) +
          ')';
      }
      if (foreground && !compass) {
        const spin = act === 'orbit' || act === 'robot' ? travel * 12 : 0;
        const zoom = act === 'burrow' || act === 'orbit' || act === 'idea' ? 0.66 : 0.19;
        const yShift = act === 'dive' ? -travel * h * 0.15 : travel * h * 0.045;
        foreground.style.transform =
          'translate3d(' +
          -x * 22 +
          'px,' +
          (-y * 14 + yShift) +
          'px,0) scale(' +
          (1 + travel * zoom) +
          ') rotate(' +
          spin +
          'deg)';
      }
      strips.forEach(
        (el, i) =>
          (el.style.transform = 'translateY(' + (i % 2 === 0 ? 1 : -1) * travel * 24 + '%)')
      );
      if (ridge)
        ridge.style.transform = 'translate3d(' + -x * 8 + 'px,' + -travel * h * 0.045 + 'px,0)';
    }
    if (!paint) return;
    lastPaint = now;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ctx.strokeStyle = '#F4F2EC';
    const limit = light ? Math.ceil(points.length * 0.46) : points.length;
    for (let i = 0; i < limit; i++) {
      const p = points[i];
      const z = p.depth;
      const px =
        ((p.x + 10 + t * (snowy ? 0.044 : act === 'bank' ? 0.031 : 0.002) * z + x * 0.018 * z) %
          1) *
        w;
      const vertical = p.y + (snowy ? 0.097 : -0.015) * z * t + y * 0.018 * z;
      const py = (vertical - Math.floor(vertical)) * h;
      ctx.globalAlpha = (0.58 + 0.23 * Math.sin(t * z + p.x * 51)) * z * (px < w * 0.48 ? 0.48 : 1);
      ctx.beginPath();
      if (snowy) {
        ctx.moveTo(px, py);
        ctx.lineTo(px + z * 2, py + z * 3);
        ctx.lineWidth = 0.35 + z * 1.55;
        ctx.stroke();
      } else {
        ctx.arc(px, py, 0.34 + z * (act === 'lost' ? 1.55 : 1), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    const phase = clamp((now - trigger) / 1850);
    if (phase < 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(unit, unit);
      flourish(ctx, act, phase);
      ctx.restore();
    }
  }
  function reset() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    sy = clamp(scrollY / Math.max(1, h));
    lastPaint = -Infinity;
    if (motion.matches) {
      resetCamera();
      ctx?.clearRect(0, 0, w, h);
      plate.style.transform = '';
      if (ridge) ridge.style.transform = '';
    } else if (visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function measure() {
    const box = stage.getBoundingClientRect(),
      point = anchor.getBoundingClientRect();
    w = box.width;
    h = box.height;
    const dpr = Math.min(devicePixelRatio, compact() ? 1 : 1.5, Math.sqrt(1200000 / (w * h)));
    const width = Math.round(w * dpr);
    const height = Math.round(h * dpr);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    lastPaint = -Infinity;
    cx = point.x - box.x + point.width * 0.5;
    cy = point.y - box.y + point.height * 0.5;
    unit = point.width / 136;
  }
  window.addEventListener('inkaa:detail', measure, { signal });
  const sizes = new ResizeObserver(measure);
  sizes.observe(stage);
  sizes.observe(anchor);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    reset();
  });
  visibility.observe(stage);
  signal.addEventListener('abort', () => {
    sizes.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
  });
  document.addEventListener('visibilitychange', reset, { signal });
  motion.addEventListener('change', reset, { signal });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!visible || e.pointerType === 'touch') return;
      dx = e.clientX / innerWidth - 0.5;
      dy = e.clientY / innerHeight - 0.5;
    },
    { passive: true, signal }
  );
  window.addEventListener(
    'scroll',
    () => {
      if (visible) sy = clamp(scrollY / Math.max(1, h));
    },
    { passive: true, signal }
  );
  measure();
  return () => {
    trigger = performance.now();
  };
}
function lostStars(stage: HTMLElement) {
  const group = stage.querySelector<HTMLElement>('.lost-stars')!;
  const stars = Array.from(group.querySelectorAll('button'));
  const status = stage.querySelector<HTMLElement>('.star-progress')!;
  const count = () => stars.filter((b) => b.getAttribute('aria-pressed') === 'true').length;
  status.textContent = 'Help tara find her way home. Collect the three stars.';
  group.hidden = false;
  function take(star: HTMLButtonElement) {
    if (star.getAttribute('aria-pressed') === 'true') return;
    star.setAttribute('aria-pressed', 'true');
    const n = count();
    status.textContent =
      n === 3
        ? 'All three stars found. Tap tara to play again.'
        : n + ' of 3 stars found. Keep going!';
    if (n === 3) stage.dataset.found = 'true';
    if (!motion.matches) {
      const box = star.getBoundingClientRect(),
        goal = stage.querySelector('.chapter-perch')!.getBoundingClientRect();
      star.querySelector('i')!.animate(
        [
          { translate: '0 0', opacity: 1, scale: 1 },
          {
            translate:
              goal.x +
              goal.width / 2 -
              box.x -
              box.width / 2 +
              'px ' +
              (goal.y + goal.height / 2 - box.y - box.height / 2) +
              'px',
            opacity: 0.1,
            scale: 0.25,
          },
        ],
        { duration: 640, easing: 'ease-in-out' }
      );
    }
    document.dispatchEvent(new Event('chapter-change'));
    document.dispatchEvent(new CustomEvent('tara-star', { detail: n }));
  }
  for (const star of stars) star.addEventListener('click', () => take(star));
  return () => {
    const next = stars.find((s) => s.getAttribute('aria-pressed') !== 'true');
    if (next) take(next);
    else {
      for (const star of stars) star.setAttribute('aria-pressed', 'false');
      delete stage.dataset.found;
      status.textContent = 'Three more stars. Can you catch them all?';
      document.dispatchEvent(new Event('chapter-change'));
    }
  };
}

// Track only nearby illustrations. Read all positions before changing any
// transforms and ease toward the final scroll position without delaying input.
function scrollStudies(signal: AbortSignal) {
  const frames = Array.from(
    document.querySelectorAll<HTMLElement>(
      '.field-photo,.field-machine,.story section,.mission,.disciplines .architecture'
    )
  );
  const nativePan = CSS.supports('animation-timeline: view()');
  const shots = frames.flatMap((frame) => {
    const art = frame.querySelector<HTMLElement>('.landscape,.study,.plate,.font-telugu,img');
    if (!art) return [];
    // Measure the full article for sticky art, whose own top stays fixed.
    const track =
      frame.closest('.field-route,.field-light,.field-depths,.field-cave,.field-duo') ?? frame;
    if (nativePan && frame.classList.contains('field-photo')) {
      track.classList.add('photo-track');
      return [];
    }
    return [{ frame, track, art, progress: 0.5, goal: 0.5, active: false }];
  });
  if (!shots.length) return;
  const large = matchMedia('(min-width: 761px)');
  let raf = 0,
    last = 0,
    dirty = false;
  function schedule() {
    dirty = true;
    if (!raf && !motion.matches && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    raf = 0;
    if (motion.matches || document.hidden) return;
    const smooth = 1 - Math.exp(-Math.min(70, now - last) / 110);
    last = now;
    if (dirty) {
      for (const shot of shots) {
        const { top, height } = shot.track.getBoundingClientRect();
        shot.active = top < innerHeight + 100 && top + height > -100;
        shot.goal = clamp((innerHeight - top) / (innerHeight + height));
      }
      dirty = false;
    }
    let moving = false;
    for (const shot of shots) {
      const delta = shot.goal - shot.progress;
      const easing = Math.abs(delta) > 0.0004;
      // Reuse the texture during a zoom. Release it at rest so the browser
      // samples the original image again at the exact final scale.
      if (shot.art.classList.contains('landscape')) {
        const hint = shot.active && easing && large.matches ? 'transform' : '';
        if (shot.art.style.willChange !== hint) shot.art.style.willChange = hint;
      }
      if (!shot.active) continue;
      if (easing) {
        moving = true;
        shot.progress += delta * smooth;
      } else shot.progress = shot.goal;
      const { art, frame } = shot;
      const t = shot.progress - 0.5;
      if (art.classList.contains('landscape')) {
        art.style.translate = '0 ' + t * 15 + '%';
        art.style.scale = String(1.22 - t * 0.12);
      } else if (frame.classList.contains('field-machine')) {
        art.style.rotate = t * 32 + 'deg';
        art.style.scale = String(1 - Math.abs(t) * 0.36);
      } else {
        art.style.translate = '0 ' + t * -11 + '%';
        art.style.scale = String(1 - Math.abs(t) * 0.24);
      }
    }
    if (moving) raf = requestAnimationFrame(draw);
  }
  signal.addEventListener('abort', () => cancelAnimationFrame(raf));
  motion.addEventListener(
    'change',
    () => {
      if (motion.matches)
        for (const { art } of shots) {
          art.style.translate = '';
          art.style.scale = '';
          art.style.rotate = '';
          art.style.willChange = '';
        }
      schedule();
    },
    { signal }
  );
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', schedule, { signal });
  window.addEventListener('pageshow', schedule, { signal });
  document.addEventListener('visibilitychange', schedule, { signal });
  schedule();
}
function storytelling(signal: AbortSignal) {
  const steps = Array.from(document.querySelectorAll<HTMLElement>('.pass-step'));
  const pass = document.querySelector<HTMLElement>('.crossing');
  const shots = Array.from(document.querySelectorAll<HTMLElement>('[data-shot]'));
  const display = photoStack(shots, signal, 850);
  const topics = Array.from(document.querySelectorAll('section[id^="topic-"]'));
  const links = document.querySelectorAll('.field-index a');

  if (pass)
    watchChapters(
      steps,
      0.53,
      (index) => {
        const current = Math.max(0, index);
        if (pass.dataset.frame === String(current)) return;
        display(current);
        pass.dataset.frame = String(current);
        shots.forEach((shot, i) => shot.classList.toggle('lit', i === current));
      },
      signal
    );
  watchChapters(
    topics,
    0.56,
    (index) => {
      links.forEach((link, i) => {
        if (i === index) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    },
    signal
  );
}

export function startChapters(signal: AbortSignal) {
  const stage = document.querySelector<HTMLElement>('.page-head,.correspondence')!;
  const perch = stage.querySelector<HTMLElement>('.chapter-perch,.mail-perch')!;
  const act = document.body.dataset.act!;
  const bot = document.querySelector<HTMLButtonElement>('.companion')!;
  const cue = stage.querySelector<HTMLButtonElement>('[data-cue]');
  const effect = atmosphere(stage, perch, act, signal);
  storytelling(signal);
  scrollStudies(signal);
  const collect = act === 'lost' ? lostStars(stage) : null;
  if (cue) {
    cue.hidden = false;
    cue.addEventListener('click', () => bot.click());
  }
  bot.addEventListener(
    'click',
    () => {
      if (bot.dataset.trick === 'constellation') return;
      if (act === 'dawn') {
        const lit = document.body.dataset.dawn !== 'lit';
        document.body.dataset.dawn = lit ? 'lit' : 'night';
        if (cue) {
          cue.lastElementChild!.textContent = lit ? 'Bring back dusk' : 'Bring the dawn';
        }
      }
      collect?.();
      if (motion.matches) return;
      effect();
      perform(bot.querySelector('svg')!, act);
    },
    { signal }
  );
}
