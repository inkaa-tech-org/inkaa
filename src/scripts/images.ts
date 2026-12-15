// A landscape can be shared by multiple sections. Each instance owns its
// loading state so a late decode never changes another slide or another route.
export function watchPhoto(img: HTMLImageElement, signal: AbortSignal, ready?: () => void) {
  const picture = img.closest('picture');
  const host = picture ?? img;
  let retried = false;
  let generation = 0;
  host.dataset.image = img.loading === 'lazy' ? 'waiting' : 'pending';

  function fail() {
    if (signal.aborted || !img.complete || img.naturalWidth) return;
    generation++;
    if (!retried) {
      retried = true;
      const url = new URL(img.currentSrc || img.src);
      // Use the other local rendition once if a mobile or desktop asset fails.
      const small = url.pathname.endsWith('-sm.webp');
      picture?.querySelector('source')?.remove();
      img.src = url.pathname.replace(/(-sm)?\.webp$/, small ? '.webp' : '-sm.webp');
      return;
    }
    host.dataset.image = 'fallback';
  }

  async function loaded() {
    const id = ++generation;
    const src = img.currentSrc;
    try {
      await img.decode();
    } catch {
      // Resizing can interrupt decode. A valid painted image is still usable.
      if (!img.naturalWidth) return;
    }
    if (signal.aborted || id !== generation || img.currentSrc !== src || !img.naturalWidth) return;
    host.dataset.image = 'ready';
    ready?.();
    host.dispatchEvent(new Event('inkaa:photo', { bubbles: true }));
  }
  img.addEventListener('load', loaded, { signal });
  img.addEventListener('error', fail, { signal });
  if (img.complete && img.naturalWidth) void loaded();
  else if (img.complete && img.currentSrc) fail();
}

// Native lazy loading remains the fallback. Start work just before scroll
// reveals a section, including sticky layers that are still transparent.
export function mountImages(root: Element, signal: AbortSignal) {
  const nearby = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const img = entry.target as HTMLImageElement;
        nearby.unobserve(img);
        if (!img.complete) {
          const host = img.closest('picture') ?? img;
          if (host.dataset.image === 'waiting') host.dataset.image = 'pending';
          img.loading = 'eager';
        }
      }
    },
    { rootMargin: '1400px 0px' }
  );
  for (const img of root.querySelectorAll<HTMLImageElement>(
    'picture.landscape img, .menu-image, .drawer-thumb'
  )) {
    if (img.closest('.film')) continue;
    watchPhoto(img, signal);
    if (img.loading === 'lazy') nearby.observe(img);
  }
  signal.addEventListener('abort', () => nearby.disconnect(), { once: true });
}

// Keep the painted layers in order, even if scrolling reverses partway
// through a dissolve. Never start a second transition on a retired photo.
export function photoStack(frames: HTMLElement[], signal: AbortSignal, duration: number) {
  if (!frames.length) return () => {};
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let requested = frames[0];
  let target = requested;
  let raf = 0;
  const stack = [target];
  target.dataset.layer = 'base';

  function settle() {
    cancelAnimationFrame(raf);
    raf = 0;
    // Only discard the old layers once the destination is fully opaque.
    target.dataset.layer = 'base';
    for (const frame of stack) {
      if (frame !== target) delete frame.dataset.layer;
      frame.style.removeProperty('opacity');
      frame.style.removeProperty('z-index');
    }
    stack.length = 0;
    stack.push(target);
  }

  function show() {
    if (requested === target || !requested.querySelector('picture[data-image="ready"]')) return;
    cancelAnimationFrame(raf);
    target = requested;
    if (!stack.includes(target)) {
      target.dataset.layer = 'front';
      target.style.zIndex = String(stack.length);
      stack.push(target);
    }
    if (still.matches) return settle();

    // An existing destination stays where it is. Uncover it by fading
    // only the layers above it, starting from the last painted opacities.
    const start = performance.now();
    const layers = stack.slice(Math.max(1, stack.indexOf(target))).map((frame) => {
      const from = Number(frame.style.opacity);
      return { frame, from, delta: (frame === target ? 1 : 0) - from };
    });
    const time = duration * Math.sqrt(Math.max(...layers.map(({ delta }) => Math.abs(delta))));
    if (!time) return settle();

    function blend(now: number) {
      const t = Math.max(0, (now - start) / time);
      if (t >= 1) return settle();
      const progress = t * t * (3 - 2 * t);
      for (const { frame, from, delta } of layers)
        frame.style.opacity = String(from + delta * progress);
      raf = requestAnimationFrame(blend);
    }
    raf = requestAnimationFrame(blend);
  }

  for (const frame of frames) frame.addEventListener('inkaa:photo', show, { signal });
  still.addEventListener('change', settle, { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(raf));
  return (index: number) => {
    requested = frames[index] ?? stack[0];
    show();
  };
}
