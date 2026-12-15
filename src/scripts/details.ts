const still = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(hover: hover) and (pointer: fine) and (forced-colors:none)');
const magnetSelector =
  'main .action,main .cue,.site-header__cta,.mail-topics button,.direct-email,.email-line button';
const subjects =
  '.folio,.folio-print,.field-photo,.field-machine,.scope,.atlas a,.mission img,.architecture a,.use-cases a,.field-index a,.study,.terrain-controls button,.site-header__panel-link,.menu-image,.action,.cue,.title-mask,.domain-statement';
function photoOf(el: Element) {
  return (
    el.closest<HTMLElement>('.folio')?.dataset.photo ??
    el.querySelector('picture img')?.getAttribute('src')?.split('/').at(-1)?.split('.')[0]
  );
}
export function startDetails() {
  const bot = document.querySelector<HTMLButtonElement>('.companion')!;
  const eyes = bot.querySelector<SVGGElement>('.eye')!;
  const cursor = document.createElement('div');
  cursor.className = 'flare-pointer';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.append(cursor);
  let magnet: HTMLElement | null = null;
  let target: Element | null = null;
  let x = 0,
    y = 0,
    frame = 0,
    reset = 0;
  let pointing = false;
  let scrolled = false;
  function release() {
    if (!magnet) return;
    magnet.style.removeProperty('--pull-x');
    magnet.style.removeProperty('--pull-y');
    magnet.classList.remove('magnetic');
    magnet = null;
  }
  function rest() {
    pointing = false;
    scrolled = false;
    release();
    cursor.classList.remove('tracking');
    document.documentElement.classList.remove('fine-pointer');
    eyes.style.removeProperty('translate');
    target = null;
  }
  function follow() {
    if ((!target && !pointing) || still.matches || bot.dataset.farewell) {
      eyes.style.removeProperty('translate');
      return;
    }
    const bounds = bot.getBoundingClientRect();
    const r = target?.getBoundingClientRect();
    const dx = (r ? r.left + r.width * 0.5 : x) - bounds.left - bounds.width * 0.5;
    const dy = (r ? r.top + r.height * 0.5 : y) - bounds.top - bounds.height * 0.46;
    const scale = Math.max(110, Math.hypot(dx, dy));
    eyes.style.translate = (dx * 13) / scale + 'px ' + (dy * 8) / scale + 'px';
  }
  function update() {
    frame = 0;
    // A stationary mouse can stay over the fixed header while the page moves.
    // Retarget once per frame, preserving the flare until it reaches native UI.
    if (scrolled) {
      scrolled = false;
      track(document.elementFromPoint(x, y));
    }
    follow();
    if (!pointing) return;
    cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if (magnet && !still.matches) {
      const r = magnet.getBoundingClientRect();
      magnet.style.setProperty('--pull-x', Math.tanh((x - r.left - r.width * 0.5) / 80) * 6 + 'px');
      magnet.style.setProperty('--pull-y', Math.tanh((y - r.top - r.height * 0.5) / 30) * 4 + 'px');
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function look(el: Element) {
    clearTimeout(reset);
    target = el.closest(subjects);
    queue();
    if (target)
      reset = window.setTimeout(() => {
        target = null;
        queue();
      }, 1450);
  }
  function track(el: Element | null) {
    if (
      !el ||
      !el.closest('main,header') ||
      el.closest(
        'footer,dialog,input,textarea,select,[contenteditable],.terrain-viewer canvas,[data-terrain],main p:not(:has(a)),pre,code,.companion[data-farewell]'
      )
    ) {
      if (pointing) rest();
      return;
    }
    if (!pointing) {
      pointing = true;
      document.documentElement.classList.add('fine-pointer');
      cursor.classList.add('tracking');
    }
    cursor.classList.toggle('intent', !!el.closest('a,button,summary'));
    const hit = el.closest<HTMLElement>(magnetSelector);
    const next = hit?.closest('.hero') || still.matches ? null : hit;
    if (next !== magnet) {
      release();
      magnet = next;
      magnet?.classList.add('magnetic');
    }
    if (target !== el.closest(subjects)) look(el);
  }
  document.addEventListener(
    'pointermove',
    (e) => {
      if (!desktop.matches || e.pointerType !== 'mouse' || !(e.target instanceof Element)) {
        if (pointing) rest();
        return;
      }
      x = e.clientX;
      y = e.clientY;
      scrolled = false;
      track(e.target);
      if (pointing) queue();
    },
    { passive: true }
  );
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target instanceof Element && e.target.closest('main,header')) look(e.target);
      cursor.classList.add('pressed');
    },
    { passive: true }
  );
  document.addEventListener('focusin', (e) => {
    if (e.target instanceof Element && e.target.closest('main,header')) look(e.target);
  });
  for (const name of ['pointerup', 'pointercancel'])
    window.addEventListener(name, () => cursor.classList.remove('pressed'));
  document.documentElement.addEventListener('pointerleave', rest);
  document.addEventListener('keydown', rest);
  window.addEventListener('blur', rest);
  desktop.addEventListener('change', rest);
  window.addEventListener('pagehide', rest);
  window.addEventListener(
    'scroll',
    () => {
      if (!pointing) return;
      scrolled = true;
      queue();
    },
    { passive: true }
  );
}

// Keep the artwork moving independently of the text and its lighting.
export function mountPhotography(signal: AbortSignal) {
  const bot = document.querySelector<HTMLButtonElement>('.companion')!;
  const footer = document.querySelector('footer')!;
  const hero = document.querySelector<HTMLElement>('main .hero');
  const chapter = document.querySelector<HTMLElement>('.exposure');
  const base = chapter && photoOf(chapter);
  const sheets = new Map<HTMLElement, HTMLElement>();
  const visible = new Set<HTMLElement>();
  const plates = document.querySelectorAll<HTMLElement>(
    'main .scope, main .exposure, main .field-photo,main .folio-print,main .atlas a,main .closing, main .pass-frames [data-shot]'
  );
  for (const el of plates) {
    const kind = photoOf(el);
    if (!kind) continue;
    el.dataset.climate = kind;
    const air = document.createElement('div');
    air.className = 'air';
    air.setAttribute('aria-hidden', 'true');
    el.querySelector('picture')!.after(air);
  }
  let frame = 0;
  let atFooter = false;
  // Reuse the wide dawn photograph during a pan, then let the browser
  // rasterize it at its final position for full sharpness.
  const dawn = document.querySelector<HTMLElement>('.folio-dawn .folio-print .landscape');
  const dense = matchMedia('(min-width: 761px) and (min-resolution: 2dppx)');
  let release = 0;
  function finishPan() {
    if (dawn) dawn.style.willChange = '';
  }
  function render() {
    frame = 0;
    // The flight attribute already tracks the pinned panorama. A single
    // visible photo needs no layout read to determine the nearest light.
    let scene = hero ? bot.dataset.flight : base;
    let distance = Infinity;
    const candidates = Array.from(visible).filter(
      (el) => !el.closest('[data-plate]:not(.selected),[data-shot]:not(.lit)')
    );
    for (const el of candidates) {
      if (candidates.length > 1) {
        const r = el.getBoundingClientRect();
        const d = Math.abs(innerHeight * 0.53 - r.top - r.height * 0.5);
        if (d >= distance || !r.width) continue;
        distance = d;
      }
      scene = el.dataset.climate;
    }
    const light = atFooter ? '' : (scene ?? '');
    for (const [el, picture] of sheets) {
      const mid = innerHeight * 0.53;
      const r = el.getBoundingClientRect();
      const progress = (mid - r.top - r.height * 0.5) / Math.max(1, (r.height + innerHeight) * 0.5);
      picture.style.translate = still.matches ? '' : '0 ' + (-6 * progress).toFixed(3) + '%';
    }
    if (light !== bot.dataset.light) bot.dataset.light = light;
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement;
      if (el === footer) atFooter = e.isIntersecting;
      else if (el.matches('.folio, .domain-statement')) {
        if (e.isIntersecting) el.classList.add('seen');
        if (el.matches('.folio')) {
          if (e.isIntersecting)
            sheets.set(el, el.querySelector<HTMLElement>('.folio-print .landscape')!);
          else sheets.delete(el);
        }
      } else if (e.isIntersecting) visible.add(el);
      else visible.delete(el);
    }
    queue();
  });
  for (const el of document.querySelectorAll('main [data-climate],.folio,.domain-statement'))
    observer.observe(el);
  observer.observe(footer);
  const suit = new MutationObserver(queue);
  suit.observe(bot, { attributes: true, attributeFilter: ['data-flight'] });
  document.body.addEventListener('animationend', queue, { signal });
  window.addEventListener(
    'scroll',
    () => {
      if (sheets.size && dawn && dense.matches && !still.matches) {
        if (!dawn.style.willChange) dawn.style.willChange = 'translate';
        clearTimeout(release);
        release = window.setTimeout(finishPan, 200);
      }
      if (sheets.size || visible.size > 1) queue();
    },
    { passive: true, signal }
  );
  window.addEventListener('resize', queue, { signal });
  still.addEventListener('change', queue, { signal });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    suit.disconnect();
    clearTimeout(release);
    finishPan();
    cancelAnimationFrame(frame);
  });
  render();
}
