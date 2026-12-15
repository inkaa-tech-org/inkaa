import { photoStack } from './images';
import type { HorizonController } from './horizon-webgl';
const media = matchMedia('(prefers-reduced-motion: reduce)');
export function startMotion(signal: AbortSignal) {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-horizon-canvas]');

  const steps = Array.from(document.querySelectorAll<HTMLElement>('[data-domain-step]'));
  const plates = document.querySelectorAll<HTMLElement>('[data-plate]');
  const display = photoStack(Array.from(plates), signal, 520);
  const desktop = matchMedia('(min-width:761px)');
  const illustrations = steps.map((step) => step.querySelector<HTMLElement>('.scope')!);
  function placeIllustrations() {
    const sticky = desktop.matches && !media.matches && !fallback;
    for (const [index, step] of steps.entries()) {
      const art = illustrations[index];
      if (sticky) plates[index].append(art);
      else step.querySelector('h3')?.after(art);
    }
    if (sticky && plates.length)
      display(Array.from(plates).findIndex((el) => el.classList.contains('selected')));
    document.querySelector('.sequence')?.classList.toggle('has-stack', sticky);
  }
  let stop = () => {};
  let fallback = false;
  let generation = 0;
  function activate(step: HTMLElement) {
    display(steps.indexOf(step));
    for (const plate of plates)
      plate.classList.toggle('selected', plate.dataset.plate === step.dataset.domainStep);
  }
  function syncMotion() {
    const id = ++generation;
    stop();
    placeIllustrations();
    document.documentElement.classList.toggle('still', fallback || media.matches);
    document.documentElement.dispatchEvent(new Event('inkaa-motion'));
    if (media.matches || fallback) return;
    let hero: HorizonController | null = null;
    let cleanup = () => {};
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
    if (canvas) {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (id !== generation) return;
          void import('./horizon-webgl')
            .then(({ mountHorizonWebGL }) => {
              if (id !== generation) return;
              hero = mountHorizonWebGL(canvas);
            })
            .catch(() => {
              canvas.removeAttribute('data-horizon-ready');
            });
        })
      );
    }
    if (canvas || steps.length)
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
        .then(([{ gsap }, { ScrollTrigger }]) => {
          if (id !== generation) return;
          gsap.registerPlugin(ScrollTrigger);
          const ctx = gsap.context(() => {
            if (canvas)
              ScrollTrigger.create({
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                onUpdate: (s) => hero?.setState({ scrollProgress: s.progress }),
              });
            for (const node of document.querySelectorAll('[data-reveal]')) {
              if (node.getBoundingClientRect().top < innerHeight) continue;
              gsap.from(node, {
                y: 48,
                duration: 1.05,
                ease: 'power3.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: node, start: 'top 94%', once: true },
              });
            }
            for (const step of steps)
              ScrollTrigger.create({
                trigger: step,
                start: 'top 55%',
                end: 'bottom 55%',
                onEnter: () => activate(step),
                onEnterBack: () => activate(step),
              });
          });
          cleanup = () => ctx.revert();
        })
        .catch(() => {
          if (id !== generation) return;
          fallback = true;
          syncMotion();
        });
    stop = () => {
      observer.disconnect();
      cleanup();
      hero?.dispose();
      canvas?.removeAttribute('data-horizon-ready');
    };
  }
  desktop.addEventListener('change', placeIllustrations, { signal });
  media.addEventListener('change', syncMotion, { signal });
  function dispose() {
    generation++;
    stop();
  }
  signal.addEventListener('abort', dispose);
  syncMotion();
}
