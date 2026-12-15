import { photoStack } from './images';
import { watchChapters } from './watch-chapters';
import type { HorizonController } from './horizon-webgl';

const media = matchMedia('(prefers-reduced-motion: reduce)');

export function startMotion(signal: AbortSignal) {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-horizon-canvas]');
  const stage = canvas?.closest<HTMLElement>('.hero');
  const steps = Array.from(document.querySelectorAll<HTMLElement>('[data-domain-step]'));
  const plates = Array.from(document.querySelectorAll<HTMLElement>('[data-plate]'));
  const display = photoStack(plates, signal, 520);
  const desktop = matchMedia('(min-width:761px)');
  const illustrations = steps.map((step) => step.querySelector<HTMLElement>('.scope')!);
  let selected = 0;
  function placeIllustrations() {
    const sticky = desktop.matches && !media.matches;
    for (const [index, step] of steps.entries()) {
      const art = illustrations[index];
      if (sticky) plates[index].append(art);
      else step.querySelector('h3')?.after(art);
    }
    document.querySelector('.sequence')?.classList.toggle('has-stack', sticky);
    if (sticky && plates.length) display(selected);
  }

  let stop = () => {};
  function syncMotion() {
    stop();
    placeIllustrations();
    document.documentElement.classList.toggle('still', media.matches);
    document.documentElement.dispatchEvent(new Event('inkaa-motion'));
    if (media.matches) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
        if (entry.isIntersecting) entry.target.classList.add('seen');
      }
    });
    for (const el of document.querySelectorAll(
      '.plate,.hero,.closing,.scope,.architecture,.use-cases,.band,.page-head,.domain,.estuary'
    ))
      observer.observe(el);

    const session = new AbortController();
    const lifetime = session.signal;
    let hero: HorizonController | undefined;
    stop = () => {
      session.abort();
      observer.disconnect();
      hero?.dispose();
    };
    if (!stage || !canvas) return;

    watchChapters(
      steps,
      0.55,
      (index) => {
        selected = Math.max(0, index);
        if (desktop.matches) display(selected);
        plates.forEach((plate, i) => plate.classList.toggle('selected', i === selected));
      },
      lifetime
    );

    // Text is visible from first paint. Run each entrance once, with no
    // scroll ticker and no off-screen transforms left behind.
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal.unobserve(entry.target);
          const anim = entry.target.animate(
            [{ transform: 'translateY(48px)' }, { transform: 'none' }],
            { duration: 1050, easing: 'cubic-bezier(.165,.84,.44,1)' }
          );
          lifetime.addEventListener('abort', () => anim.cancel(), { once: true });
        }
      },
      { rootMargin: '0px 0px -' + Math.round(innerHeight * 0.06) + 'px 0px' }
    );
    for (const node of document.querySelectorAll('[data-reveal]')) {
      if (node.getBoundingClientRect().top >= innerHeight) reveal.observe(node);
    }
    lifetime.addEventListener('abort', () => reveal.disconnect(), { once: true });

    // The WebGL sky uses only the pinned section's progress. Stop sending
    // messages once the visitor has passed it.
    let height = 1;
    let progress = -1;
    function updateSky() {
      const next = Math.min(1, Math.max(0, scrollY / height));
      if (next === progress) return;
      progress = next;
      hero?.setState({ scrollProgress: next });
    }
    const size = new ResizeObserver(([entry]) => {
      height = Math.max(1, entry.contentRect.height);
      updateSky();
    });
    size.observe(stage);
    lifetime.addEventListener('abort', () => size.disconnect(), { once: true });
    window.addEventListener('scroll', updateSky, { passive: true, signal: lifetime });
    requestAnimationFrame(() => {
      if (lifetime.aborted) return;
      void import('./horizon-webgl')
        .then(({ mountHorizonWebGL }) => {
          if (lifetime.aborted) return;
          hero = mountHorizonWebGL(canvas);
          progress = -1;
          updateSky();
        })
        .catch(() => canvas.removeAttribute('data-horizon-ready'));
    });
  }
  desktop.addEventListener('change', placeIllustrations, { signal });
  media.addEventListener('change', syncMotion, { signal });
  signal.addEventListener('abort', () => stop(), { once: true });
  syncMotion();
}
