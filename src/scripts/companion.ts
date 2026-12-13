const moods: Record<string, string> = {
  land: 'hello',
  sky: 'joy',
  water: 'awe',
  space: 'stars',
  underground: 'sleep',
};
const reactions = ['love', 'dizzy', 'wink', 'awe'];
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
type Stop = { x: number; y: number; size: number; face: string; angle: number };

export function startCompanion(hero: HTMLElement, still: () => boolean) {
  const bot = hero.querySelector<HTMLButtonElement>('.companion')!;
  const body = bot.querySelector<SVGSVGElement>('svg')!;
  const perch = hero.querySelector<HTMLElement>('.perch')!;
  const gaze = bot.querySelector<SVGGElement>('.gaze')!;
  const panel = hero.querySelector<HTMLElement>('.panorama')!;
  const world = document.querySelector<HTMLElement>('.world')!;
  const mountain = document.querySelector<HTMLElement>('.relief')!;
  const architecture = document.querySelector<HTMLElement>('.architecture .plate')!;
  const end = document.querySelector<HTMLElement>('.closing .wrap img')!;
  const shore = document.querySelector<HTMLElement>('.shore')!;
  // Keep the travelling button clear of reading and interaction areas.
  const obstacles = Array.from(
    document.querySelectorAll<HTMLElement>(
      'main .band a,main .band p,main .band h2,main .domain h3,.scope,footer a'
    )
  );
  const steps = Array.from(document.querySelectorAll<HTMLElement>('[data-domain-step]'));
  const chapter = document.querySelector<HTMLElement>('#domains .wrap > .label')!;
  const apps = document
    .querySelector<HTMLElement>('.use-cases')!
    .parentElement!.querySelector<HTMLElement>('.label')!;
  // One focusable SVG travels from the pinned opening to the other chapters.
  hero.after(bot);
  bot.classList.add('travelling');
  bot.disabled = false;
  let fraction = 0,
    bank = 0,
    scene = 'land',
    mood = 'hello',
    reaction = 0,
    timer = 0,
    scheduled = 0;
  let lastX = 0,
    lastY = 0;
  let lastTime = 0;
  let pose: Stop | undefined;
  let dirty = true;
  let aim: Stop;
  function destination(): Stop {
    const anchor = perch.getBoundingClientRect();
    const height = innerHeight;
    const wide = innerWidth > 760;
    const start: Stop = {
      x: anchor.left + anchor.width * (0.5 + fraction),
      y: anchor.top + anchor.height * 0.5 - bank * anchor.width * 0.18,
      size: anchor.width * (1 - 0.105 * Math.abs(bank)),
      face: moods[scene],
      angle: still() ? 0 : -6 + bank * 12,
    };
    let aim = start;
    if (panel.getBoundingClientRect().bottom < height - 1) {
      const stops = [start];
      const add = (
        el: Element,
        x: number,
        y: number,
        size: number,
        face: string,
        angle: number,
        dx = 0,
        dy = 0
      ) => {
        const box = el.getBoundingClientRect();
        stops.push({
          x: box.left + box.width * x + dx,
          y: box.top + box.height * y + dy,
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
      add(mountain, 0.8, 0.13, wide ? 100 : 68, 'stars', 7);
      add(apps, 1, 0.5, 68, 'joy', -7, -36);
      add(end, 0.5, 0.5, 82, 'love', 4);
      add(
        shore,
        wide ? 0.31 : 0.23,
        wide ? 0.31 : 0.36,
        Math.min(112, innerWidth * 0.14),
        'wink',
        -9
      );
      const mid = height * 0.54;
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
      // Find a nearby open landing spot without making the character disappear.
      const w = innerWidth;
      const minY = wide ? 122 : 101;
      aim.y = Math.min(height - 46, Math.max(minY, aim.y));
      const rects = obstacles
        .map((el) => el.getBoundingClientRect())
        .filter((rect) => rect.width > 0 && rect.bottom >= 0 && rect.top <= height);
      const clear = (x: number, y: number, r: number) =>
        !rects.some(
          (box) => box.left < x + r && box.right > x - r && box.top < y + r && box.bottom > y - r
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
    }
    if (rootMenuOpen()) aim = { ...aim, x: innerWidth - 101, y: 34, size: 48 };
    return aim;
  }
  function rootMenuOpen() {
    return document.documentElement.classList.contains('nav-drawer-open');
  }
  function draw(now: number) {
    scheduled = 0;
    if (dirty) {
      aim = destination();
      dirty = false;
    }
    const dt = Math.min(75, Math.max(1, now - lastTime));
    lastTime = now;
    if (!pose || still()) pose = { ...aim };
    const smooth = 1 - Math.exp(-dt / 93);
    let moving = false;
    for (const key of ['x', 'y', 'size', 'angle'] as const) {
      if (Math.abs(aim[key] - pose[key]) < 0.09) pose[key] = aim[key];
      else {
        pose[key] += smooth * (aim[key] - pose[key]);
        moving = true;
      }
    }
    const x = Math.max(pose.size * 0.49, Math.min(pose.x, innerWidth - pose.size * 0.49));
    bot.style.transform =
      'translate3d(' +
      x +
      'px,' +
      pose.y +
      'px,0) translate(-50%,-50%) rotate(' +
      pose.angle +
      'deg) scale(' +
      pose.size / 280 +
      ')';
    lastX = x;
    lastY = pose.y;
    mood = aim.face;
    if (!timer && bot.dataset.expression !== mood) bot.dataset.expression = mood;
    if (moving) scheduled = requestAnimationFrame(draw);
  }
  function schedule() {
    dirty = true;
    if (!scheduled) scheduled = requestAnimationFrame(draw);
  }
  new MutationObserver(schedule).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  function interact() {
    const i = reaction++ % reactions.length;
    bot.dataset.expression = reactions[i];
    if (!still()) {
      for (const a of body.getAnimations()) if (a.id === 'reaction') a.cancel();
      const spin = i === 1;
      body.animate(
        [
          { rotate: '0deg', scale: '1' },
          { rotate: '-16deg', scale: '.83', offset: 0.2 },
          { rotate: spin ? '378deg' : '18deg', scale: '1.15', offset: 0.68 },
          { rotate: spin ? '360deg' : '0deg', scale: '1' },
        ],
        { id: 'reaction', duration: spin ? 970 : 640, easing: 'ease-in-out' }
      );
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = 0;
      bot.dataset.expression = mood;
    }, 1700);
  }
  function look(e: PointerEvent) {
    if (still() || e.pointerType === 'touch') return;
    const dx = Math.tanh((e.clientX - lastX) / 160);
    const dy = Math.tanh((e.clientY - lastY) / 140);
    gaze.style.transform = 'translate(' + dx * 15 + 'px,' + dy * 10 + 'px)';
  }
  bot.addEventListener('click', interact);
  window.addEventListener('pointermove', look, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    gaze.style.transform = '';
  });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(document.body);
  return (x: number, arc: number, kind: string) => {
    fraction = x;
    bank = arc;
    scene = kind;
    if (!pose) draw(performance.now());
    else schedule();
  };
}
