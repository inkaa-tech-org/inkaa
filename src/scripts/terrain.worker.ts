import { startTerrain, type Driver, type Update } from './terrain';
let driver: Driver | undefined;
self.onmessage = ({ data }: MessageEvent<Update & { surface?: OffscreenCanvas }>) => {
  try {
    if (data.surface && data.size)
      driver = startTerrain(data.surface, data.size, (ready) =>
        self.postMessage(ready ? 'ready' : 'hidden')
      );
    else driver?.update(data);
  } catch {
    driver?.dispose();
    self.postMessage('fallback');
  }
};
