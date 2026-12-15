import type { Illustration } from './illustration-renderer';

// Keep at most one request in flight and one pending pose, so a busy
// worker never plays a backlog of pointer or scroll positions.
export function createPainter(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  painted: (frame: Illustration) => void
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let worker: Worker | undefined;
  let current: Illustration | undefined;
  let pending: Illustration | undefined;
  let local: typeof import('./illustration-renderer').paintIllustration | undefined;

  function size({ width, height }: Illustration) {
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
  }
  function drawLocal() {
    if (!signal.aborted && local && pending) {
      size(pending);
      local(ctx!, pending);
      painted(pending);
      pending = undefined;
    }
  }
  function fallback() {
    worker?.terminate();
    worker = undefined;
    pending ??= current;
    current = undefined;
    void import('./illustration-renderer')
      .then(({ paintIllustration }) => {
        // Bitmap copies replace the entire frame. Local drawing layers many shapes.
        ctx!.globalCompositeOperation = 'source-over';
        local = paintIllustration;
        drawLocal();
      })
      .catch(() => {
        // The static SVG stays visible if the local renderer is unavailable.
      });
  }
  function send() {
    if (signal.aborted || current || !pending) return;
    if (!worker) return drawLocal();
    current = pending;
    pending = undefined;
    worker.postMessage(current);
  }

  try {
    if (!window.OffscreenCanvas || !window.Worker) throw new Error('Use local canvas');
    worker = new Worker(new URL('./illustration.worker.ts', import.meta.url), { type: 'module' });
    worker.onerror = (event) => {
      event.preventDefault();
      fallback();
    };
    worker.onmessage = ({ data }: MessageEvent<ImageBitmap | null>) => {
      if (!data) return fallback();
      if (!signal.aborted && current) {
        size(current);
        ctx.globalCompositeOperation = 'copy';
        ctx.drawImage(data, 0, 0);
        painted(current);
      }
      data.close();
      current = undefined;
      send();
    };
  } catch {
    fallback();
  }
  signal.addEventListener('abort', () => worker?.terminate());
  return (frame: Illustration) => {
    pending = frame;
    send();
  };
}
