"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, Zap } from "lucide-react";
import styles from "./AsteroidsGame.module.css";

type Mode = "ready" | "flying" | "paused" | "over";
type Bonus = "repair" | "rapid" | "split" | "laser";
type Point = { x: number; y: number };
type Target = Point & { vx: number; hp: number; radius: number; flash: number };
type Rock = Target & { vy: number; spin: number; shape: Point[] };
type Raider = Target & { cooldown: number };
type Bolt = Point & { vx: number; length: number; power: number; pierced?: Set<Target> };
type Drop = Point & { type: Bonus };
type Spark = Point & { vx: number; vy: number; life: number; color: string };
type Control = "play" | "pause" | "auto" | "left" | "right";

const items = {
  repair: { label: "Repair", icon: "+", color: "#91ffda" },
  split: { label: "Split", icon: "S", color: "#8fe6ff" },
  rapid: { label: "Rapid", icon: "R", color: "#ffce73" },
  laser: { label: "Laser", icon: "L", color: "#dbacff" },
};
const bonuses = Object.keys(items) as Bonus[];
const bestKey = "haoming.asteroids.best";
const initial = { mode: "ready" as Mode, score: 0, best: 0, hull: 100, auto: false, boost: "", seconds: 0 };
const tau = Math.PI * 2;
const random = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function polygon(ctx: CanvasRenderingContext2D, points: number[], fill: string, stroke?: string) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string | CanvasGradient) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
}

// Render the planet, atmosphere and distant stars only when the viewport changes.
function backdrop(w: number, h: number) {
  const layer = document.createElement("canvas");
  layer.width = Math.ceil(w);
  layer.height = Math.ceil(h);
  const ctx = layer.getContext("2d")!;
  const cx = w * 0.83, cy = h * 0.19, radius = Math.min(w, h) * 0.36;
  const haze = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 2.2);
  haze.addColorStop(0, "#206281");
  haze.addColorStop(0.48, "#102e48");
  haze.addColorStop(1, "#070d1b");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, h);
  for (let i = 1; i <= 240; i++) {
    const x = ((i * 0.618034) % 1) * w;
    const y = ((Math.sin(i * 39.9) + 1) * 734.7 % 1) * h;
    disc(ctx, x, y, 0.35 + (i % 7) / 10, i % 4 ? "#b9f1ff4d" : "#f2f8ff88");
  }
  const planet = ctx.createRadialGradient(cx + radius * 0.38, cy + radius * 0.5, 0, cx, cy, radius);
  planet.addColorStop(0, "#0a1429");
  planet.addColorStop(0.84, "#10273d");
  planet.addColorStop(0.97, "#144461");
  planet.addColorStop(1, "#458099");
  disc(ctx, cx, cy, radius, planet);
  ctx.translate(cx, cy);
  ctx.rotate(-0.38);
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * (1.35 + i * 0.05), radius * (0.18 + i * 0.009), 0, -0.8, Math.PI + 0.8);
    ctx.strokeStyle = i % 4 ? "#7dcfff18" : "#7dcfff38";
    ctx.lineWidth = i % 4 ? 1 : 2;
    ctx.stroke();
  }
  return layer;
}

function drawShip(ctx: CanvasRenderingContext2D, ship: Point, bank: number, flame: number, shield: boolean) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(bank * 0.16);
  if (shield) {
    disc(ctx, 0, 0, 29, "#ff9d9d24");
    ctx.strokeStyle = "#ffa18f";
    ctx.stroke();
  }
  polygon(ctx, [-6, 10, 0, 26 + flame, 6, 10], "#26cfeb");
  polygon(ctx, [-3, 10, 0, 20 + flame * 0.6, 3, 10], "#efffff");
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    polygon(ctx, [2, -13, 19, 8, 20, 17, 4, 10], "#3183a0", "#79eeef");
    polygon(ctx, [8, 0, 17, 12, 7, 8], "#0a385b");
    polygon(ctx, [0, -24, 5, -10, 9, 14, 0, 11], side === 1 ? "#91ffda" : "#f4ffff");
    ctx.restore();
  }
  polygon(ctx, [0, -14, 4, -4, 0, 5, -4, -4], "#0a2b51");
  ctx.restore();
}

function drawRock(ctx: CanvasRenderingContext2D, rock: Rock, time: number) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  const angle = time * rock.spin;
  ctx.rotate(angle);
  const facets = ["#263149", "#394860", "#556582", "#778ca7"];
  const shape = rock.shape;
  for (let i = 0; i < shape.length; i++) {
    const a = shape[i], b = shape[(i + 1) % shape.length];
    const middle = rock.radius * -0.23;
    const light = Math.cos(angle + (i + 0.5) * tau / shape.length + 2.4);
    const color = facets[Math.round((light + 1) * 1.5)];
    polygon(ctx, [middle, middle, a.x, a.y, b.x, b.y], color, color);
  }
  polygon(ctx, shape.flatMap(p => [p.x, p.y]), rock.flash > 0 ? "#ffffff88" : "transparent", "#a3b3c9");
  const r = rock.radius;
  disc(ctx, r * 0.28, -r * 0.17, r * 0.25, "#15213666");
  disc(ctx, -r * 0.37, r * 0.28, r * 0.14, "#15213680");
  ctx.restore();
}

function runGame(canvas: HTMLCanvasElement, publish: (hud: typeof initial) => void) {
  const ctx = canvas.getContext("2d")!;
  const movement = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ship = { x: 0, y: 0, bank: 0, grace: 0, cooldown: 0 };
  const state = { ...initial };
  try { state.best = Number(localStorage.getItem(bestKey)) || 0; } catch { /* Storage may be disabled. */ }

  let w = 0, h = 0, elapsed = 0, rockTimer = 0, alienTimer = 0;
  let scene: HTMLCanvasElement;
  let rocks: Rock[] = [], raiders: Raider[] = [], bolts: Bolt[] = [];
  let drops: Drop[] = [], sparks: Spark[] = [], incoming: Point[] = [];
  let bonus: Bonus | null = null, duration = 0;
  let frame = 0, previous = 0;
  let drag: { id: number; x: number } | null = null;
  const keys = new Set<string>();
  const stars = Array.from({ length: 56 }, () => ({ x: Math.random(), y: Math.random(), speed: random(16, 72) }));

  function sync() {
    state.best = Math.max(state.best, state.score);
    publish({ ...state });
  }

  function save() {
    if (!state.score || state.score < state.best) return;
    try { localStorage.setItem(bestKey, String(state.best)); } catch { /* Session best remains available. */ }
  }

  function rockAt(x: number, y: number, radius: number): Rock {
    const edges = Math.floor(random(8, 13));
    const shape = Array.from({ length: edges }, (_, i) => {
      const length = radius * random(0.78, 1.12);
      return { x: Math.cos(i * tau / edges) * length, y: Math.sin(i * tau / edges) * length };
    });
    return {
      x, y, radius, shape, hp: radius, flash: 0, spin: random(-0.7, 0.7),
      vx: random(-32, 32), vy: random(64, 103) + Math.min(120, elapsed * 0.9),
    };
  }

  function reset() {
    Object.assign(state, initial, { best: state.best });
    Object.assign(ship, { x: w / 2, y: h - 46, bank: 0, grace: 0, cooldown: 0 });
    keys.clear();
    drag = null;
    elapsed = 0;
    duration = 0;
    bonus = null;
    rockTimer = 1;
    alienTimer = 5;
    rocks = [rockAt(w * 0.15, h * 0.2, 33), rockAt(w * 0.82, h * 0.28, 26), rockAt(w / 2, 20, 19)];
    raiders = [];
    bolts = [];
    incoming = [];
    sparks = [];
    drops = [];
  }

  function burst(p: Point, color: string, count: number) {
    if (movement.matches) return;
    for (let i = 0; i < count; i++) {
      sparks.push({ x: p.x, y: p.y, vx: random(-120, 120), vy: random(-120, 120), life: random(0.1, 0.42), color });
    }
  }

  function damage(amount: number) {
    if (ship.grace > 0) return;
    state.hull = Math.max(0, state.hull - Math.round(amount));
    ship.grace = 0.8;
    burst(ship, "#ff9982", 18);
    if (state.hull === 0) state.mode = "over";
    sync();
  }

  function hit(target: Target, isRock: boolean, dt: number) {
    target.flash -= dt;
    for (let i = bolts.length - 1; i >= 0; i--) {
      const bolt = bolts[i];
      if (bolt.pierced?.has(target)) continue;
      const dy = Math.max(0, Math.abs(bolt.y - target.y) - bolt.length / 2);
      if (Math.hypot(bolt.x - target.x, dy * (isRock ? 1 : 1.7)) > target.radius + 2) continue;
      if (bolt.pierced) bolt.pierced.add(target);
      else bolts.splice(i, 1);
      target.hp -= bolt.power;
      target.flash = 0.08;
      burst(bolt, "#acfff3", 3);
      if (target.hp > 0) continue;
      state.score += isRock ? Math.floor(target.radius) : 300;
      burst(target, isRock ? "#ccdbf5" : "#ff9fbe", 16);
      if (Math.random() < (isRock ? 0.14 : 0.35)) {
        const type = bonuses[Math.floor(Math.random() * bonuses.length)];
        drops.push({ x: clamp(target.x, 14, w - 14), y: target.y, type });
      }
      sync();
      return true;
    }
    return false;
  }

  function step(dt: number) {
    elapsed += dt;
    const direction = Number(keys.has("arrowright") || keys.has("d") || keys.has("right"))
      - Number(keys.has("arrowleft") || keys.has("a") || keys.has("left"));
    ship.bank += (direction - ship.bank) * dt * 12;
    ship.x = clamp(ship.x + direction * dt * clamp(w * 0.85, 260, 510), 20, w - 20);
    ship.grace -= dt;
    if (bonus) {
      duration = Math.max(0, duration - dt);
      if (!duration) { bonus = null; state.boost = ""; }
      if (state.seconds !== Math.ceil(duration)) {
        state.seconds = Math.ceil(duration);
        sync();
      }
    }
    ship.cooldown -= dt;
    if (state.auto && ship.cooldown <= 0) {
      const laser = bonus === "laser";
      for (const offset of bonus === "split" ? [-1, 0, 1] : [0]) {
        bolts.push({
          x: ship.x + offset * 8, y: ship.y - (laser ? 42 : 24), vx: offset * 150,
          length: laser ? 54 : 15, power: laser ? 50 : bonus ? 15 : 20,
          pierced: laser ? new Set() : undefined,
        });
      }
      ship.cooldown = laser ? 0.4 : bonus === "rapid" ? 0.08 : 0.24;
    }
    rockTimer -= dt;
    if (rockTimer <= 0) {
      const r = random(17, Math.min(50, 31 + elapsed * 0.2));
      rocks.push(rockAt(random(r, w - r), -r, r));
      rockTimer = Math.max(0.38, 1.35 - elapsed * 0.011) * random(0.8, 1.15);
    }
    alienTimer -= dt;
    if (alienTimer <= 0) {
      const side = Math.random() < 0.5 ? 1 : -1;
      raiders.push({
        x: side === 1 ? -26 : w + 26, y: random(40, h * 0.36),
        vx: side * Math.min(w * 0.29, 120 + elapsed * 0.7),
        radius: 22, hp: 50, flash: 0, cooldown: 0.85,
      });
      alienTimer = Math.max(3, 8.5 - elapsed * 0.06);
    }
    bolts = bolts.filter(b => {
      b.x += b.vx * dt;
      b.y -= (b.pierced ? 970 : 620) * dt;
      return b.y > -30 && b.x > 0 && b.x < w;
    });
    drops = drops.filter(drop => {
      drop.y += 106 * dt;
      if (Math.hypot(drop.x - ship.x, drop.y - ship.y) > 30) return drop.y < h + 18;
      if (drop.type === "repair") state.hull = Math.min(100, state.hull + 30);
      else {
        bonus = drop.type;
        duration = state.seconds = 10;
        state.boost = items[bonus].label;
      }
      state.score += 50;
      burst(ship, items[drop.type].color, 16);
      sync();
      return false;
    });
    raiders = raiders.filter(raider => {
      raider.x += raider.vx * dt;
      if (hit(raider, false, dt)) return false;
      raider.cooldown -= dt;
      if (raider.cooldown <= 0 && raider.x > 0 && raider.x < w) {
        incoming.push({ x: raider.x, y: raider.y + 7 });
        raider.cooldown = random(0.9, 1.45);
      }
      return raider.x > -30 && raider.x < w + 30;
    });
    incoming = incoming.filter(b => {
      b.y += dt * 300;
      if (Math.hypot(b.x - ship.x, b.y - ship.y) > 18) return b.y < h + 6;
      damage(15);
      return false;
    });
    rocks = rocks.filter(rock => {
      rock.x += rock.vx * dt;
      rock.y += rock.vy * dt;
      if (rock.x < rock.radius || rock.x > w - rock.radius) {
        rock.x = clamp(rock.x, rock.radius, w - rock.radius);
        rock.vx *= -1;
      }
      if (hit(rock, true, dt)) return false;
      if (Math.hypot(rock.x - ship.x, rock.y - ship.y) > rock.radius + 12) return rock.y < h + rock.radius;
      damage(rock.hp);
      burst(rock, "#c9deff", 8);
      return false;
    });
    sparks = sparks.filter(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      return p.life > 0;
    });
  }

  function draw() {
    ctx.drawImage(scene, 0, 0, w, h);
    const time = movement.matches ? 0 : elapsed;
    for (const star of stars) {
      ctx.fillStyle = "#bbddff99";
      ctx.fillRect(star.x * w, (star.y * h + time * star.speed) % h, 1.35, star.speed / 30);
    }
    for (const rock of rocks) drawRock(ctx, rock, time);
    for (const alien of raiders) {
      ctx.save();
      ctx.translate(alien.x, alien.y);
      polygon(ctx, [-23,-8, -7,-3, 0,-11, 7,-3, 23,-8, 14,7, 0,13, -14,7], alien.flash > 0 ? "#ffd3e2" : "#94375f", "#ff97b3");
      polygon(ctx, [-12,0, 0,-6, 12,0, 0,8], "#ff658a");
      disc(ctx, 0, 0, 3.5, "#fff1e4");
      ctx.restore();
    }
    for (const b of bolts) {
      const color = b.pierced ? items.laser.color : bonus ? items[bonus].color : "#8fffea";
      const width = b.pierced ? 7 : 3;
      ctx.fillStyle = color + "44";
      ctx.fillRect(b.x - width, b.y - b.length / 2, width * 2, b.length);
      ctx.fillStyle = color;
      ctx.fillRect(b.x - width / 2, b.y - b.length / 2, width, b.length);
    }
    for (const b of incoming) {
      disc(ctx, b.x, b.y, 7, "#fa477966");
      disc(ctx, b.x, b.y, 4.5, "#ff6985");
      disc(ctx, b.x, b.y, 2.3, "#fff2c8");
    }
    for (const p of drops) {
      const { color, icon } = items[p.type];
      polygon(ctx, [p.x,p.y-17, p.x+17,p.y, p.x,p.y+17, p.x-17,p.y], "#071826", color);
      ctx.font = "bold 15px monospace";
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(icon, p.x, p.y + 1);
    }
    if (state.mode !== "over") drawShip(ctx, ship, ship.bank, Math.sin(40 * time) * 4, ship.grace > 0);
    for (const p of sparks) {
      ctx.globalAlpha = Math.min(1, p.life * 4);
      disc(ctx, p.x, p.y, 2, p.color);
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const oldWidth = w, oldHeight = h;
    h = Math.max(540, 260 * height / width);
    w = h * width / height;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    scene = backdrop(w, h);
    if (!oldWidth) reset();
    else {
      for (const p of [ship, ...rocks, ...raiders, ...bolts, ...incoming, ...drops, ...sparks]) {
        p.x *= w / oldWidth;
        p.y *= h / oldHeight;
      }
      ship.y = h - 46;
    }
    draw();
  }

  function tick(now: number) {
    let remaining = Math.min(0.075, (now - previous) / 1000);
    previous = now;
    while (remaining > 0 && state.mode === "flying") {
      const dt = Math.min(remaining, 1 / 90);
      step(dt);
      remaining -= dt;
    }
    draw();
    if (state.mode === "flying") frame = requestAnimationFrame(tick);
    else save();
  }

  function pause() {
    if (state.mode !== "flying") return;
    cancelAnimationFrame(frame);
    keys.clear();
    drag = null;
    state.mode = "paused";
    save();
    sync();
  }

  function control(action: Control, down = true) {
    if (action === "pause") { pause(); return; }
    if (!down) { keys.delete(action); return; }
    if (state.mode === "over") reset();
    if (state.mode !== "flying") {
      if (!w) return;
      if (state.mode === "ready") state.auto = true;
      state.mode = "flying";
      previous = performance.now();
      canvas.focus({ preventScroll: true });
      frame = requestAnimationFrame(tick);
    } else if (action === "auto") state.auto = !state.auto;
    if (action === "left" || action === "right") {
      ship.x = clamp(ship.x + (action === "left" ? -18 : 18), 20, w - 20);
      keys.add(action);
    }
    sync();
  }

  function keydown(event: KeyboardEvent) {
    if (event.metaKey || event.altKey || event.ctrlKey) return;
    const key = event.key.toLowerCase();
    if (key === "p") {
      if (!event.repeat) control(state.mode === "flying" ? "pause" : "play");
    } else if (key === " " || key === "enter") {
      if (event.target instanceof HTMLButtonElement) return;
      if (!event.repeat) control(key === " " ? "auto" : "play");
    } else if (["arrowleft", "arrowright", "a", "d"].includes(key)) {
      if (!event.repeat && state.mode === "ready") control("play");
      if (state.mode === "flying") keys.add(key);
    } else return;
    event.preventDefault();
  }

  function keyup(event: KeyboardEvent) {
    keys.delete(event.key.toLowerCase());
  }

  function pointerDown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || state.mode === "over" || state.mode === "paused") return;
    control("play");
    state.auto = true;
    sync();
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX };
  }

  function pointerMove(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId || state.mode !== "flying") return;
    const dx = (event.clientX - drag.x) * w / canvas.clientWidth;
    ship.x = clamp(ship.x + dx, 20, w - 20);
    ship.bank = clamp(dx / 12, -1, 1);
    drag.x = event.clientX;
  }

  const release = () => { drag = null; };
  const visibility = () => { if (document.hidden) pause(); };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  sync();
  canvas.focus({ preventScroll: true });
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", keyup);
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("lostpointercapture", release);
  return {
    control,
    dispose() {
      cancelAnimationFrame(frame);
      save();
      observer.disconnect();
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("lostpointercapture", release);
    },
  };
}

export function AsteroidsGame({ onExit }: { onExit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<ReturnType<typeof runGame> | null>(null);
  const [hud, setHud] = useState(initial);
  useEffect(() => {
    const session = runGame(canvas.current!, setHud);
    game.current = session;
    return () => { session.dispose(); game.current = null; };
  }, []);
  useEffect(() => {
    const quit = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "q" && !event.metaKey && !event.ctrlKey) onExit();
    };
    window.addEventListener("keydown", quit);
    return () => window.removeEventListener("keydown", quit);
  }, [onExit]);

  const playing = hud.mode === "flying";
  const over = hud.mode === "over";
  const paused = hud.mode === "paused";
  return (
    <section className={styles.game} aria-label="Asteroids">
      <div className={styles.panel}>
        <div className={styles.hud}>
          <div>Score <strong>{String(hud.score).padStart(5, "0")}</strong></div>
          <div>Best <strong>{hud.best}</strong></div>
          <div className={styles.hull} data-low={hud.hull <= 30}>
            Hull {hud.hull}%
            <div className={styles.track}><span style={{ width: `${hud.hull}%` }} /></div>
          </div>
          <button
            type="button" title={paused ? "Resume (P)" : "Pause (P)"}
            aria-label={paused ? "Resume" : "Pause"} aria-keyshortcuts="P"
            disabled={!playing && !paused}
            onClick={() => game.current?.control(playing ? "pause" : "play")}
          >
            {paused ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
          </button>
        </div>
        <div className={styles.board}>
          <canvas
            ref={canvas} tabIndex={0} aria-label="Drag or use left and right arrows to steer. Space toggles automatic fire. P pauses. Q exits."
          />
          {hud.boost && playing && <span className={styles.bonus}>{hud.boost} {hud.seconds}s</span>}
          {!playing && (
            <div className={styles.overlay}>
              <div role="status">
                <h2>{over ? "Game over" : paused ? "Paused" : "Asteroids"}</h2>
                <p>{over ? `Score ${hud.score} · Best ${hud.best}` : "Dodge the rocks and collect diamonds."}</p>
              </div>
              <div className={styles.actions}>
                <button type="button" className={styles.primary} onClick={() => game.current?.control("play")}>
                  {over ? <RotateCcw size={16} aria-hidden /> : <Play size={16} aria-hidden />}
                  {over ? "Retry" : paused ? "Resume" : "Launch"}
                </button>
                {(paused || over) && <button type="button" onClick={onExit}>Exit</button>}
              </div>
            </div>
          )}
        </div>
        <div className={styles.controls}>
          {(["left", "right"] as const).map(side => (
            <button
              type="button" key={side} disabled={paused || over} aria-label={`Move ${side}`}
              onPointerDown={event => {
                if (event.button !== 0) return;
                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);
                game.current?.control(side);
              }}
              onLostPointerCapture={() => game.current?.control(side, false)}
              onClick={event => {
                if (!event.detail) {
                  game.current?.control(side);
                  game.current?.control(side, false);
                }
              }}
            >
              {side === "left" ? <ArrowLeft size={18} aria-hidden /> : <ArrowRight size={18} aria-hidden />}
            </button>
          ))}
          <span className={styles.hint}>Drag or use ← → to steer</span>
          <button
            type="button" className={styles.auto} aria-pressed={hud.auto} aria-keyshortcuts="Space"
            disabled={paused || over} onClick={() => {
              game.current?.control("auto");
              canvas.current?.focus({ preventScroll: true });
            }}
          >
            <Zap size={15} aria-hidden /> Auto-fire {hud.auto ? "on" : "off"} <kbd>Space</kbd>
          </button>
        </div>
      </div>
    </section>
  );
}
