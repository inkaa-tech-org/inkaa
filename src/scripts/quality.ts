// Only sample frames during actual motion. Give the input and character
// full-rate updates, reducing the cost of decorative layers first.
export function compact() {
  return document.documentElement.dataset.detail === 'light';
}
export function startQuality() {
  const small = matchMedia('(max-width:760px), (pointer:coarse)');
  const modest =
    navigator.hardwareConcurrency <= 4 ||
    ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let sampling = false,
    last = 0,
    samples = 0,
    slow = 0,
    strong = 0,
    upgrade = 0,
    cooldown = 0;
  function set(light: boolean) {
    const root = document.documentElement;
    if (root.dataset.detail && compact() === light) return;
    root.dataset.detail = light ? 'light' : 'full';
    window.dispatchEvent(new Event('inkaa:detail'));
  }
  function sample(time: number) {
    if (document.hidden || reduced.matches) {
      sampling = false;
      return;
    }
    if (last) {
      samples++;
      if (time - last > 25) slow++;
    }
    last = time;
    if (samples < 32) {
      requestAnimationFrame(sample);
      return;
    }
    if (slow >= 9) {
      strong = 0;
      set(true);
    } else if (!modest && !small.matches && compact() && slow <= 2) {
      if (++strong >= 2) {
        // Never resize every canvas to a larger backing store mid-gesture.
        upgrade = window.setTimeout(() => {
          if (!small.matches && !document.hidden) set(false);
          upgrade = 0;
        }, 350);
      }
    } else strong = 0;
    sampling = false;
    cooldown = time + 1700;
  }
  function check() {
    if (upgrade) {
      clearTimeout(upgrade);
      upgrade = 0;
    }
    if (modest || small.matches) return;
    if (sampling || document.hidden || reduced.matches || performance.now() < cooldown) return;
    last = samples = slow = 0;
    sampling = true;
    requestAnimationFrame(sample);
  }
  small.addEventListener('change', () => {
    strong = 0;
    set(modest || small.matches);
    check();
  });
  set(modest || small.matches);
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('pointerdown', check, { passive: true });
  window.addEventListener('resize', check, { passive: true });
  window.addEventListener('pageshow', check);
  check();
}
