import { clearTimeout, setTimeout } from 'node:timers';
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import { startPreviewServer } from './preview-server.mjs';
import { loadEnv } from 'vite';
Object.assign(process.env, loadEnv('production', process.cwd(), 'PUBLIC_'));
let pending = false,
  building = false,
  server,
  timer;
function rebuild() {
  if (building) {
    pending = true;
    return;
  }
  building = true;
  const child = spawn(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' });
  child.once('exit', async (code) => {
    if (!code && !server) {
      server = await startPreviewServer();
      console.log('Development preview at ' + server.baseUrl + ' — refresh after rebuild');
    }
    building = false;
    if (pending) {
      pending = false;
      rebuild();
    }
  });
}
for (const dir of ['src', 'scripts'])
  watch(dir, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(rebuild, 180);
  });
rebuild();
