import '../styles/global.css';
import './navigation';
import { mountImages } from './images';
import { startPreviews } from './previews';
import { startDetails, mountPhotography } from './details';
import { startMotion } from './motion-orchestrator';
import { startCinema } from './cinema';
import { startLake } from './lake';
import { startQuality } from './quality';

// Each HTML document owns its listeners. A cached document resumes in place.
const page = new AbortController();
const { signal } = page;
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) page.abort();
});
function mount() {
  startMotion(signal);
  mountImages(document.querySelector('main')!, signal);
  startCinema(signal);
  mountPhotography(signal);
  const terrain = document.querySelector<HTMLElement>('[data-terrain]');
  if (terrain) {
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        watcher.disconnect();
        void import('./terrain-viewer')
          .then(({ mountTerrain }) => {
            if (!signal.aborted) mountTerrain(terrain, signal);
          })
          .catch(() => {
            /* Leave the server-rendered relief visible. */
          });
      },
      { rootMargin: '600px' }
    );
    watcher.observe(terrain);
    signal.addEventListener('abort', () => watcher.disconnect());
  }
  if (document.body.dataset.act)
    void import('./chapters').then(({ startChapters }) => {
      if (!signal.aborted) startChapters(signal);
    });
  if (document.querySelector('.direct-email,#contact-form-root'))
    void import('./contact-mount').then(({ mountContact }) => {
      if (!signal.aborted) mountContact(signal);
    });
}
startQuality();
mountImages(document.querySelector('#site-header')!, signal);
startPreviews();
startDetails();
mount();
const intro = document.querySelector<HTMLElement>('.home-intro');
if (
  intro &&
  !location.hash &&
  !scrollY &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  try {
    if (!sessionStorage.getItem('inkaa:opening')) {
      sessionStorage.setItem('inkaa:opening', '1');
      intro.dataset.intro = 'true';
      document.dispatchEvent(new Event('tara:awaken'));
      window.addEventListener('pagehide', () => intro.remove(), { once: true });
    }
  } catch {
    // Leave the opening unobstructed if storage is unavailable.
  }
}
const lake = document.querySelector<HTMLCanvasElement>('[data-reflection]');
if (lake) startLake(lake);
