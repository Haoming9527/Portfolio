"use client";

import { useEffect, useReducer, useRef, type KeyboardEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, LogOut, Pause, Play, RotateCcw } from "lucide-react";
import styles from "../Arcade.module.css";

const SIZE = 20;
const directions = [
  { dx: 1, dy: 0, label: "Right", icon: ArrowRight },
  { dx: 0, dy: 1, label: "Down", icon: ArrowDown },
  { dx: -1, dy: 0, label: "Left", icon: ArrowLeft },
  { dx: 0, dy: -1, label: "Up", icon: ArrowUp },
];

type Point = { x: number; y: number };
type State = {
  body: Point[];
  heading: number;
  turns: number[];
  food: Point;
  score: number;
  best: number;
  mode: "playing" | "paused" | "over" | "won";
};

type Action =
  | { type: "tick"; random: number }
  | { type: "turn"; direction?: number }
  | { type: "restart" | "toggle" | "pause" };

function start(best = 0): State {
  return {
    body: Array.from({ length: 5 }, (_, i) => ({ x: 10 - i, y: 10 })),
    heading: 0,
    food: { x: 14, y: 6 },
    turns: [],
    score: 0,
    best,
    mode: "playing",
  };
}

function spawnFood(body: Point[], random: number) {
  const occupied = new Set(body.map(({ x, y }) => y * SIZE + x));
  let freeIndex = Math.floor(random * (SIZE * SIZE - occupied.size));
  for (let i = 0; i < SIZE * SIZE; i++) {
    if (!occupied.has(i) && freeIndex-- === 0) return { x: i % SIZE, y: Math.floor(i / SIZE) };
  }
  return null;
}

function advance(state: State, action: Action): State {
  const { body, heading, turns, mode, food } = state;
  if (action.type === "restart") return start(state.best);
  if (action.type === "toggle") {
    if (mode === "over" || mode === "won") return start(state.best);
    return { ...state, mode: mode === "paused" ? "playing" : "paused" };
  }
  if (mode !== "playing") return state;
  if (action.type === "pause") return { ...state, mode: "paused" };
  if (action.type === "turn") {
    const previous = turns.at(-1) ?? heading;
    const direction = action.direction ?? (previous + 1) % 4;
    // Queue up to two corners, never a reversal into the neck.
    if (turns.length >= 2 || direction % 2 === previous % 2) return state;
    return { ...state, turns: [...turns, direction] };
  }
  if (action.type !== "tick") return state;

  const next = turns[0] ?? heading;
  const { dx, dy } = directions[next];
  const x = (body[0].x + dx + SIZE) % SIZE;
  const y = (body[0].y + dy + SIZE) % SIZE;
  const eat = x === food.x && y === food.y;
  // A normal move frees the tail cell before the head arrives.
  const remaining = eat ? body : body.slice(0, -1);
  if (remaining.some(p => p.x === x && p.y === y)) return { ...state, mode: "over" };

  const moved = [{ x, y }, ...remaining];
  const target = eat ? spawnFood(moved, action.random) : food;
  const score = state.score + Number(eat);
  return {
    body: moved, heading: next, turns: turns.slice(1), food: target ?? food,
    score, best: Math.max(score, state.best), mode: target ? "playing" : "won",
  };
}

function Snake({ body, heading }: Pick<State, "body" | "heading">) {
  const head = body[0];
  return (
    <g transform="translate(.5 .5)">
      {body.slice(1).map(({ x, y }, i) => {
        const end = body[i];
        const width = 0.8 - 0.28 * i / body.length;
        const wrap = Math.abs(x - end.x) + Math.abs(y - end.y) > 1;
        return (
          <g key={i} fill="#91ffda" opacity={1 - 0.55 * i / body.length}>
            {!wrap && <path d={`M${x} ${y} L${end.x} ${end.y}`} stroke="#91ffda" strokeWidth={width} />}
            <circle cx={x} cy={y} r={width / 2} />
          </g>
        );
      })}
      <g transform={`translate(${head.x} ${head.y}) rotate(${heading * 90})`}>
        <rect x="-.47" y="-.47" width=".94" height=".94" rx=".34" fill="#ceffef" />
        <circle cx=".12" cy="-.21" r=".095" fill="#123539" />
        <circle cx=".12" cy=".21" r=".095" fill="#123539" />
      </g>
    </g>
  );
}

export function SnakeGame({ onExit }: { onExit: () => void }) {
  const [state, dispatch] = useReducer(advance, 0, start);
  const { body, food, heading, mode, score, best } = state;
  const playing = mode === "playing";
  const finished = mode === "over" || mode === "won";
  const label = playing ? "Pause" : finished ? "Play again" : "Resume";
  const board = useRef<HTMLDivElement>(null);
  const swipe = useRef<Point | null>(null);
  const speed = Math.max(84, 146 - score * 3);

  useEffect(() => {
    board.current?.focus({ preventScroll: true });
    const pause = () => dispatch({ type: "pause" });
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => dispatch({ type: "tick", random: Math.random() }), speed);
    return () => clearInterval(id);
  }, [playing, speed]);

  function act(action: Action) {
    board.current?.focus({ preventScroll: true });
    dispatch(action);
  }

  function keyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (event.target instanceof HTMLButtonElement && (key === " " || key === "enter")) return;
    const direction = ["arrowright", "arrowdown", "arrowleft", "arrowup"].indexOf(key);
    if (direction !== -1) {
      event.preventDefault();
      if (!event.repeat && playing) act({ type: "turn", direction });
    } else if ([" ", "p", "r", "enter"].includes(key)) {
      event.preventDefault();
      if (!event.repeat) act({ type: key === "r" ? "restart" : "toggle" });
    } else if (key === "q" || key === "escape") {
      event.stopPropagation();
      event.preventDefault();
      onExit();
    }
  }

  return (
    <section className={styles.game} aria-label="Snake" onKeyDown={keyDown}>
      <div className={styles.panel}>
        <div className={styles.stats}>
          <span>Score<strong>{score}</strong></span>
          <span>Best<strong>{best}</strong></span>
          <span>Length<strong>{body.length}</strong></span>
        </div>
        <div className={styles.guide}>
          <p>Swipe to steer or tap to turn clockwise.</p>
          <p className={styles.keys}>
            Use the <strong>arrow keys</strong> to collect gold. Move through an edge to appear on the other side.
            Press <strong>Space</strong> to pause.
          </p>
        </div>
        <div className={styles.stage} tabIndex={0} ref={board} role="group" aria-label="Snake board. Arrow keys to turn, space to pause."
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            swipe.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerCancel={() => { swipe.current = null; }}
          onPointerUp={event => {
            if (!event.isPrimary || !swipe.current) return;
            const x = event.clientX - swipe.current.x;
            const y = event.clientY - swipe.current.y;
            swipe.current = null;
            if (!playing) act({ type: "toggle" });
            else if (Math.max(Math.abs(x), Math.abs(y)) < 10) act({ type: "turn" });
            else act({ type: "turn", direction: Math.abs(x) > Math.abs(y) ? (x > 0 ? 0 : 2) : (y > 0 ? 1 : 3) });
          }}>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
            <defs>
              <pattern id="snake-dots" width="1" height="1" patternUnits="userSpaceOnUse">
                <circle cx=".5" cy=".5" r=".058" fill="#324156" />
              </pattern>
            </defs>
            <rect width={SIZE} height={SIZE} fill="url(#snake-dots)" />
            {mode !== "won" && (
              <g transform={`translate(${food.x + 0.5} ${food.y + 0.5})`}>
                <circle r=".66" fill="#ffcf7526" />
                <circle r=".39" fill="#ffcf75" />
                <circle r=".13" fill="#fff3cd" />
              </g>
            )}
            <Snake body={body} heading={heading} />
          </svg>
          {!playing && (
            <div className={styles.overlay} role="status">
              <strong>{mode === "paused" ? "Paused" : mode === "won" ? "Board complete" : "Game over"}</strong>
              <span>{mode === "paused" ? "Tap to resume" : `Score ${score}`}</span>
            </div>
          )}
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={() => act({ type: "toggle" })} aria-label={label}>
            {playing ? <Pause /> : <Play />} <span>{label}</span>
          </button>
          <button type="button" onClick={finished ? onExit : () => act({ type: "restart" })} aria-label={finished ? "Exit" : "Restart"}>
            {finished ? <LogOut /> : <RotateCcw />} <span>{finished ? "Exit" : "Restart"}</span>
          </button>
        </div>
        <div className={styles.controls}>
          {[2, 3, 1, 0].map(direction => {
            const { label, icon: Icon } = directions[direction];
            return (
              <button key={label} type="button" aria-label={label} title={label} disabled={!playing}
                onClick={() => act({ type: "turn", direction })}><Icon /></button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
