const reactions = ['love', 'dizzy', 'wink', 'awe'];
const key = 'inkaa:tap';
export function bringTara(bot: HTMLButtonElement, still: () => boolean) {
  const art = bot.querySelector('svg')!;
  const gaze = bot.querySelector<SVGGElement>('.gaze')!;
  let mood = 'hello',
    reaction = 0,
    timer = 0,
    idle = 0,
    quiet = 0,
    lastTap = 0,
    taps = 0;
  let sleeping = false;
  const show = (face: string) => {
    if (bot.dataset.expression !== face) bot.dataset.expression = face;
  };
  function react(face: string, duration: number) {
    clearTimeout(timer);
    sleeping = false;
    show(face);
    timer = window.setTimeout(() => {
      timer = 0;
      delete bot.dataset.trick;
      show(mood);
    }, duration);
  }
  function snooze() {
    if (still() || document.hidden || timer) return;
    sleeping = true;
    bot.dataset.trick = 'nap';
    show('sleep');
  }
  function rest() {
    if (document.hidden || still()) return;
    if (!timer) {
      react('think', 1500);
      art.animate(
        [
          { rotate: '0deg' },
          { rotate: '-13deg', offset: 0.32 },
          { rotate: '7deg', offset: 0.72 },
          { rotate: '0deg' },
        ],
        { duration: 1600, easing: 'ease-in-out' }
      );
    }
    idle = window.setTimeout(snooze, 10000);
  }
  function wake() {
    if (sleeping) {
      sleeping = false;
      delete bot.dataset.trick;
      show(mood);
    }
    const now = performance.now();
    if (now < quiet) return;
    quiet = now + 450;
    clearTimeout(idle);
    idle = window.setTimeout(rest, 9500);
  }
  function sparkle() {
    react('stars', 2100);
    bot.dataset.trick = 'constellation';
  }
  function interact() {
    wake();
    const now = performance.now();
    taps = now - lastTap < 650 ? taps + 1 : 1;
    lastTap = now;
    // Only the next tap in the sequence is shared. Each page sets its own pose.
    try {
      const saved = Number(sessionStorage.getItem(key));
      if (Number.isInteger(saved) && saved >= 0 && saved < reactions.length) reaction = saved;
      sessionStorage.setItem(key, String((reaction + 1) % reactions.length));
    } catch {
      // The sequence still works locally with storage blocked.
    }
    const i = reaction;
    reaction = (i + 1) % reactions.length;
    delete bot.dataset.trick;
    if (taps === 3 && !['lost', 'dawn'].includes(document.body.dataset.act ?? '')) {
      sparkle();
      taps = 0;
    } else react(reactions[i], 1700);
    if (still() || document.body.dataset.act) return;
    for (const a of art.getAnimations()) if (a.id === 'reaction') a.cancel();
    const spin = i === 1;
    art.animate(
      [
        { rotate: '0deg', scale: '1' },
        { rotate: '-16deg', scale: '.83', offset: 0.2 },
        { rotate: spin ? '378deg' : '18deg', scale: '1.15', offset: 0.68 },
        { rotate: spin ? '360deg' : '0deg', scale: '1' },
      ],
      { id: 'reaction', duration: spin ? 970 : 640, easing: 'ease-in-out' }
    );
  }
  let x = 0,
    y = 0;
  function look(e: PointerEvent) {
    wake();
    if (still() || e.pointerType === 'touch') return;
    const dx = Math.tanh((e.clientX - x) / 160);
    const dy = Math.tanh((e.clientY - y) / 140);
    gaze.style.transform = 'translate(' + dx * 15 + 'px,' + dy * 10 + 'px)';
  }
  let hold = 0,
    held = false;
  const release = () => {
    clearTimeout(hold);
  };
  bot.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || still()) return;
    held = false;
    release();
    hold = window.setTimeout(() => {
      held = true;
      react('joy', 1850);
      bot.dataset.trick = 'orbit';
      art.animate(
        [
          { rotate: '0deg' },
          { rotate: '-22deg', offset: 0.17 },
          { rotate: '370deg', offset: 0.84 },
          { rotate: '360deg' },
        ],
        { duration: 940, easing: 'ease-in-out' }
      );
    }, 610);
  });
  for (const name of ['pointerup', 'pointercancel', 'pointerleave'])
    bot.addEventListener(name, release);
  bot.addEventListener('click', (e) => {
    if (held && e.detail) {
      held = false;
      e.stopImmediatePropagation();
      return;
    }
    interact();
  });
  document.addEventListener('tara:awaken', () => {
    if (still()) return;
    react('sleep', 435);
    const open = window.setTimeout(() => {
      if (!lastTap && location.pathname === '/') react('hello', 430);
    }, 445);
    window.addEventListener('pagehide', () => clearTimeout(open), { once: true });
  });
  window.addEventListener('pagehide', release);

  document.addEventListener('tara-star', (e) => {
    wake();
    const count = (e as CustomEvent<number>).detail;
    if (count === 3) sparkle();
    else react(count === 1 ? 'awe' : 'joy', 850);
  });
  document.addEventListener('tara-orbit', () => {
    react('joy', 2000);
    bot.dataset.trick = 'somersault';
    if (!still())
      art.animate(
        [
          { rotate: '0deg', translate: '0 0' },
          { rotate: '-18deg', translate: '0 9%', offset: 0.16 },
          { rotate: '205deg', translate: '0 -32%', offset: 0.5 },
          { rotate: '360deg', translate: '0 0' },
        ],
        { duration: 1150, easing: 'ease-in-out' }
      );
  });
  window.addEventListener('pointermove', look, { passive: true });
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('keydown', wake);
  document.documentElement.addEventListener('pointerleave', () => {
    gaze.style.transform = '';
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(idle);
    else wake();
  });
  wake();

  return (face: string, cx: number, cy: number) => {
    x = cx;
    y = cy;
    mood = face;
    if (!sleeping && !timer) show(face);
  };
}
