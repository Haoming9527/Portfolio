import type { SceneUpdate } from "./sculpture.worker";
import type { Viewport } from "./sculpture";

// The HTML and CSS provide the first frame. No rendering runtime or GPU
// surface is needed until the visitor starts interacting with the scene.
export function initPrism(root: Document): () => void {
  const view = root.defaultView;
  const hero = root.querySelector<HTMLElement>("[data-prism]");
  const chapter = hero?.parentElement;
  const mount = hero?.querySelector<HTMLElement>("[data-prism-surface]");
  const copy = hero?.querySelector<HTMLElement>("[data-prism-copy]");
  const clock = hero?.querySelector<HTMLElement>("[data-prism-clock]");
  const toggle = hero?.querySelector<HTMLButtonElement>("[data-prism-toggle]");
  const remix = hero?.querySelector<HTMLButtonElement>("[data-prism-remix]");
  if (!view || !hero || !chapter || !mount || !copy || !clock || !toggle || !remix) return () => {};

  const motion = view.matchMedia("(prefers-reduced-motion: reduce)");
  const portrait = view.matchMedia("(max-width: 760px) and (orientation: portrait)");
  const activation = new AbortController();
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const isLight = () => !root.documentElement.classList.contains("dark");
  let running = !motion.matches;
  let visible = false;
  let chapterHeight = 0, copyHeight = 0, travel = 0;
  let frame = 0, timer = 0;
  let viewport: Viewport | undefined;
  let worker: Worker | undefined;

  const tick = () => {
    // Singapore uses UTC+8 year round. Align updates to the minute.
    const now = Date.now();
    const local = new Date(now + 8 * 60 * 60 * 1000);
    const hours = local.getUTCHours();
    const minutes = String(local.getUTCMinutes()).padStart(2, "0");
    clock.textContent = `${hours % 12 || 12}:${minutes} ${hours < 12 ? "AM" : "PM"}`;
    timer = view.setTimeout(tick, 60000 - now % 60000);
  };
  tick();

  const send = (message: SceneUpdate) => worker?.postMessage(message);
  const playback = (play: boolean) => {
    running = play;
    hero.toggleAttribute("data-paused", !running);
    toggle.title = running ? "Pause animation" : "Play animation";
    toggle.setAttribute("aria-label", toggle.title);
    send({ running });
  };
  const updateMode = (live: boolean) => {
    hero.toggleAttribute("data-live", live);
    hero.toggleAttribute("data-static", !live);
  };
  const start = () => {
    if (activation.signal.aborted) return;
    activation.abort();
    try {
      const canvas = root.createElement("canvas");
      const offscreen = canvas.transferControlToOffscreen();
      worker = new Worker("/home-assets/sculpture.js");
      worker.onmessage = event => updateMode(event.data === "ready");
      worker.onerror = () => updateMode(false);
      const scene: SceneUpdate = {
        surface: offscreen, running, viewport, travel, light: isLight(),
        visible: visible && !root.hidden,
      };
      worker.postMessage(scene, [offscreen]);
      mount.appendChild(canvas);
    } catch {
      worker?.terminate();
      worker = undefined;
      updateMode(false);
    }
  };

  playback(running);
  hero.setAttribute("data-initialized", "");
  if (!view.Worker || !view.HTMLCanvasElement.prototype.transferControlToOffscreen) {
    activation.abort();
    updateMode(false);
  } else {
    const first = { passive: true, signal: activation.signal };
    hero.addEventListener("pointermove", start, first);
    hero.addEventListener("pointerdown", start, first);
    view.addEventListener("wheel", start, first);
    view.addEventListener("scroll", start, first);
  }
  toggle.addEventListener("click", () => {
    start();
    playback(!running);
  }, { signal });
  remix.addEventListener("click", () => {
    start();
    send({ remix: true });
  }, { signal });
  motion.addEventListener("change", () => playback(!motion.matches), { signal });

  const drawScroll = () => {
    frame = 0;
    if (!viewport) return;
    const distance = chapterHeight - viewport.height;
    const progress = distance > 0 ? Math.min(1, Math.max(0, view.scrollY / distance * 0.79)) : 0;
    if (progress === travel) return;
    // The title, ticker and colour wash run during different parts of the
    // scroll. Avoid invalidating inherited styles on the entire hero for
    // values that are still at their start or end stops.
    if (progress < 0.25 || travel < 0.25) {
      hero.style.setProperty("--exit", String(Math.min(1, progress * 4)));
    }
    if (progress >= 0.25) hero.style.setProperty("--progress", String(progress));
    if ((progress >= 0.25) !== (travel >= 0.25)) {
      hero.toggleAttribute("data-exited", progress >= 0.25);
    }
    if (progress > 0.71 || travel > 0.71) {
      hero.style.setProperty("--wash", String(Math.max(0, Math.min(1, (progress - 0.71) * 5.5))));
    }
    travel = progress;
    send({ travel });
  };
  const scroll = () => {
    if (!frame) frame = view.requestAnimationFrame(drawScroll);
  };
  view.addEventListener("scroll", scroll, { passive: true, signal });
  hero.addEventListener("pointermove", event => {
    if (!running || !visible || !viewport) return;
    send({ pointer: [event.clientX * 2 / viewport.width - 1, 1 - event.clientY * 2 / viewport.height] });
  }, { signal });
  hero.addEventListener("pointerleave", () => send({ pointer: [0, 0] }), { signal });

  const visibility = () => send({ visible: visible && !root.hidden });
  root.addEventListener("visibilitychange", visibility, { signal });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
  });
  observer.observe(hero);
  const theme = new MutationObserver(() => send({ light: isLight() }));
  theme.observe(root.documentElement, { attributes: true, attributeFilter: ["class"] });
  const size = new ResizeObserver(entries => {
    for (const entry of entries) {
      const { inlineSize, blockSize } = entry.borderBoxSize[0];
      if (entry.target === hero) {
        viewport = { width: inlineSize, height: blockSize, pixelRatio: view.devicePixelRatio, badgeTop: null };
      }
      if (entry.target === chapter) chapterHeight = blockSize;
      if (entry.target === copy) copyHeight = blockSize;
    }
    if (!viewport) return;
    viewport.badgeTop = portrait.matches ? viewport.height - copyHeight : null;
    send({ viewport });
    scroll();
  });
  size.observe(hero);
  size.observe(chapter);
  size.observe(copy, { box: "border-box" });

  return () => {
    lifetime.abort();
    activation.abort();
    view.clearTimeout(timer);
    view.cancelAnimationFrame(frame);
    observer.disconnect();
    size.disconnect();
    theme.disconnect();
    worker?.terminate();
    mount.replaceChildren();
    for (const attr of ["data-live", "data-paused", "data-initialized", "data-static", "data-exited"]) {
      hero.removeAttribute(attr);
    }
    for (const key of ["--exit", "--progress", "--wash"]) hero.style.removeProperty(key);
  };
}
