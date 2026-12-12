import { createSculpture, type Viewport } from "./sculpture";

export type SceneUpdate = {
  surface?: OffscreenCanvas;
  viewport?: Viewport;
  visible?: boolean;
  running?: boolean;
  light?: boolean;
  travel?: number;
  pointer?: [number, number];
  remix?: boolean;
};

let renderer: ReturnType<typeof createSculpture> = null;
let viewport: Viewport | undefined;
let visible = false, running = false, light = false, ready = false;
let frame = 0, last = 0, elapsed = 0;
let x = 0, y = 0, targetX = 0, targetY = 0;
let shape = 0, targetShape = 0, travel = 0;

function draw(now: number) {
  frame = 0;
  if (!renderer || !visible || !viewport) return;
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
  last = now;
  if (running) {
    const easing = 1 - Math.exp(-dt * 5);
    elapsed += dt;
    x += (targetX - x) * easing;
    y += (targetY - y) * easing;
    shape += (targetShape - shape) * easing;
    frame = requestAnimationFrame(draw);
  }
  renderer.draw(elapsed, x, y, travel, shape, light);
  if (!ready) {
    ready = true;
    self.postMessage("ready");
  }
}

function schedule() {
  if (!frame && renderer && visible && viewport) {
    last = 0;
    frame = requestAnimationFrame(draw);
  }
}

function init(canvas: OffscreenCanvas) {
  renderer = createSculpture(canvas);
  if (!renderer) self.postMessage("static");
  if (viewport) renderer?.resize(viewport);
  schedule();
}

self.addEventListener("message", ({ data }: MessageEvent<SceneUpdate>) => {
  if (data.surface) {
    const canvas = data.surface;
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      ready = false;
      renderer = null;
      self.postMessage("static");
    });
    canvas.addEventListener("webglcontextrestored", () => init(canvas));
    init(canvas);
  }
  if (data.viewport) {
    viewport = data.viewport;
    renderer?.resize(viewport);
  }
  visible = data.visible ?? visible;
  running = data.running ?? running;
  light = data.light ?? light;
  travel = data.travel ?? travel;
  if (data.pointer && running) [targetX, targetY] = data.pointer;
  if (data.remix) {
    targetShape += 2.4;
    if (!running) shape = targetShape;
  }
  schedule();
});
