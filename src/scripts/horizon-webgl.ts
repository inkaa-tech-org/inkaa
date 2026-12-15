import { compact } from './quality';
import type { Size, FrameState, Driver, Update } from './terrain';
export interface HorizonController {
  setState: (state: FrameState) => void;
  dispose: () => void;
}

// A fresh surface lets a paused scene or a restored page restart after transfer.
export function mountHorizonWebGL(placeholder: HTMLCanvasElement): HorizonController {
  let canvas = placeholder.cloneNode(false) as HTMLCanvasElement;
  placeholder.replaceWith(canvas);
  let disposed = false,
    driver: Driver | undefined,
    worker: Worker | undefined;
  let state: FrameState = { scrollProgress: 0 };
  let visible = canvas.getBoundingClientRect().bottom > 0;
  const size = (): Size => ({
    width: Math.max(1, canvas.clientWidth),
    height: Math.max(1, canvas.clientHeight),
    ratio: compact() ? 1 : devicePixelRatio || 1,
    low:
      compact() ||
      innerWidth < 768 ||
      navigator.hardwareConcurrency <= 4 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4,
  });
  const ready = (ok: boolean) => {
    if (disposed) return;
    if (ok) canvas.dataset.horizonReady = 'true';
    else canvas.removeAttribute('data-horizon-ready');
  };
  const send = (msg: Update) => {
    worker?.postMessage(msg);
    driver?.update(msg);
  };
  const visibility = () => send({ active: visible && !document.hidden });
  const look = (e: PointerEvent) => {
    if (!visible || e.pointerType === 'touch') return;
    state = {
      ...state,
      lookX: (e.clientX / innerWidth) * 2 - 1,
      lookY: (e.clientY / innerHeight) * 2 - 1,
    };
    send({ state });
  };
  window.addEventListener('pointermove', look, { passive: true });
  const intersection = new IntersectionObserver(([entry]) => {
    if (entry.target === canvas) {
      visible = entry.isIntersecting;
      visibility();
    }
  });
  const refresh = () => send({ size: size() });
  const resize = new ResizeObserver(refresh);
  window.addEventListener('inkaa:detail', refresh);
  function observe() {
    intersection.observe(canvas);
    resize.observe(canvas);
  }
  async function fallback() {
    if (disposed) return;
    if (worker) {
      worker.terminate();
      worker = undefined;
      intersection.disconnect();
      resize.disconnect();
      canvas.replaceWith(placeholder);
      canvas = placeholder;
      observe();
    }
    try {
      const { startTerrain } = await import('./terrain');
      if (disposed) return;
      driver = startTerrain(canvas, size(), ready);
      send({ state });
      visibility();
    } catch {
      ready(false);
    }
  }
  observe();
  document.addEventListener('visibilitychange', visibility);
  try {
    if (!canvas.transferControlToOffscreen || !window.Worker)
      throw new Error('Use local rendering');
    worker = new Worker(new URL('./terrain.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data === 'fallback') void fallback();
      else ready(data === 'ready');
    };
    worker.onerror = (event) => {
      event.preventDefault();
      void fallback();
    };
    const surface = canvas.transferControlToOffscreen();
    worker.postMessage({ surface, size: size() }, [surface]);
    visibility();
  } catch {
    void fallback();
  }
  return {
    setState(next) {
      state = { ...state, ...next };
      send({ state });
    },
    dispose() {
      disposed = true;
      window.removeEventListener('inkaa:detail', refresh);
      window.removeEventListener('pointermove', look);
      intersection.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      worker?.terminate();
      driver?.dispose();
      if (canvas !== placeholder) canvas.replaceWith(placeholder);
      placeholder.removeAttribute('data-horizon-ready');
    },
  };
}
