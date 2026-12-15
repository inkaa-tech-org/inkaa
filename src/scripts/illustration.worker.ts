import { paintIllustration, type Illustration } from './illustration-renderer';

let surface: OffscreenCanvas;
self.onmessage = ({ data }: MessageEvent<Illustration>) => {
  try {
    surface ??= new OffscreenCanvas(data.width, data.height);
    if (surface.width !== data.width) surface.width = data.width;
    if (surface.height !== data.height) surface.height = data.height;
    const ctx = surface.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    paintIllustration(ctx, data);
    const bitmap = surface.transferToImageBitmap();
    self.postMessage(bitmap, { transfer: [bitmap] });
  } catch {
    self.postMessage(null);
  }
};
