import fragmentShader from './shaders/horizon.frag.glsl?raw';
import vertexShader from './shaders/horizon.vert.glsl?raw';
export interface Size {
  width: number;
  height: number;
  ratio: number;
  low: boolean;
}
export interface FrameState {
  scrollProgress: number;

  lookX?: number;
  lookY?: number;
}
export type Update = { size?: Size; active?: boolean; state?: FrameState };
export type Driver = { update: (msg: Update) => void; dispose: () => void };

export function startTerrain(
  surface: HTMLCanvasElement | OffscreenCanvas,
  initial: Size,
  signal: (ready: boolean) => void
): Driver {
  const options = { alpha: true, antialias: false, depth: false, stencil: false };
  const gl = surface.getContext('webgl2', options) as WebGL2RenderingContext | null;
  if (!gl) throw new Error('WebGL2 unavailable');
  const context = gl;
  function createField() {
    const program = context.createProgram();
    if (!program) throw new Error('Failed to create star field');
    function attach(type: number, source: string) {
      const shader = context.createShader(type);
      if (!shader) throw new Error('Failed to create shader');
      context.shaderSource(shader, source);
      context.compileShader(shader);
      context.attachShader(program!, shader);
      context.deleteShader(shader);
    }
    attach(context.VERTEX_SHADER, vertexShader);
    attach(context.FRAGMENT_SHADER, fragmentShader);
    context.linkProgram(program);
    if (!context.getProgramParameter(program, context.LINK_STATUS)) {
      context.deleteProgram(program);
      throw new Error('Failed to link star field');
    }
    context.useProgram(program);
    return {
      program,
      time: context.getUniformLocation(program, 'uTime'),
      scroll: context.getUniformLocation(program, 'uScrollProgress'),
      pointer: context.getUniformLocation(program, 'uLook'),
    };
  }
  let field = createField();
  let active = true,
    lost = false,
    registered = false;
  let time = 0,
    progress = 0,
    x = 0,
    y = 0;
  let size = initial,
    slow = false;
  function resize() {
    const { width, height, ratio, low } = size;
    const scale = Math.min(ratio, slow || low ? 1 : 1.5, Math.sqrt(1500000 / (width * height)));
    surface.width = Math.round(width * scale);
    surface.height = Math.round(height * scale);
    context.viewport(0, 0, surface.width, surface.height);
  }
  let target: FrameState = { scrollProgress: 0 };
  let frame = 0,
    prev = 0,
    samples = 0,
    total = 0;
  function tick(now: number) {
    frame = 0;
    if (!active || lost) return;
    const dt = prev ? now - prev : 17;
    if (!prev || dt >= 1000 / (slow ? 30 : 60) - 1) {
      prev = now;
      time += Math.min(dt, 67) * 0.001;
      const ease = 1 - Math.exp(-dt * 0.006);
      progress += (target.scrollProgress - progress) * ease;
      x += ((target.lookX ?? 0) - x) * ease;
      y += ((target.lookY ?? 0) - y) * ease;
      context.clear(context.COLOR_BUFFER_BIT);
      context.uniform1f(field.time, time);
      context.uniform1f(field.scroll, progress);
      context.uniform2f(field.pointer, x, y);
      context.drawArrays(context.POINTS, 0, size.low ? 90 : 230);
      if (!registered) {
        registered = true;
        signal(true);
      }
      if (!slow) {
        total += dt;
        if (++samples === 24) {
          if (total / samples > 28) {
            slow = true;
            resize();
          }
          total = 0;
          samples = 0;
        }
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    prev = 0;
    frame = active && !lost ? requestAnimationFrame(tick) : 0;
  }
  function onLoss() {
    lost = true;
    registered = false;
    signal(false);
    refresh();
  }
  function onRestore() {
    try {
      field = createField();
    } catch {
      signal(false);
      return;
    }
    lost = false;
    resize();
    refresh();
  }
  surface.addEventListener('webglcontextlost', onLoss);
  surface.addEventListener('webglcontextrestored', onRestore);
  resize();
  refresh();
  return {
    update(msg) {
      if (msg.size) {
        size = msg.size;
        resize();
      }
      if (msg.state) target = msg.state;
      if (msg.active !== undefined) {
        active = msg.active;
        refresh();
      }
    },
    dispose() {
      active = false;
      refresh();
      surface.removeEventListener('webglcontextlost', onLoss);
      surface.removeEventListener('webglcontextrestored', onRestore);
      context.deleteProgram(field.program);
    },
  };
}
