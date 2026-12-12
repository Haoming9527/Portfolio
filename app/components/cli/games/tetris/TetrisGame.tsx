"use client";

import { useEffect, useReducer, useRef, type KeyboardEvent } from "react";
import { ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, LogOut, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import styles from "../Arcade.module.css";

const COLS = 10;
const ROWS = 20;
const COLORS = ["", "#8fe6ff", "#8aa6ff", "#ffbd87", "#ffdf81", "#91ffda", "#c5aaff", "#ff98ae"];
const SHAPES = [
  [],
  [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
  [[2, 0, 0], [2, 2, 2], [0, 0, 0]],
  [[0, 0, 3], [3, 3, 3], [0, 0, 0]],
  [[4, 4], [4, 4]],
  [[0, 5, 5], [5, 5, 0], [0, 0, 0]],
  [[0, 6, 0], [6, 6, 6], [0, 0, 0]],
  [[7, 7, 0], [0, 7, 7], [0, 0, 0]],
];

type Piece = { x: number; y: number; matrix: number[][] };
type State = {
  arena: number[][];
  piece: Piece;
  queue: number[];
  mode: "playing" | "paused" | "over";
  score: number;
  lines: number;
};

type Action =
  | { type: "move"; offset: number }
  | { type: "rotate"; clockwise: boolean }
  | { type: "drop" | "soft" | "tick"; bag?: number[] }
  | { type: "restart"; state: State }
  | { type: "pause" | "toggle" };

function shuffle() {
  const bag = [1, 2, 3, 4, 5, 6, 7];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function spawn(id: number): Piece {
  const matrix = SHAPES[id];
  return { x: Math.floor((COLS - matrix.length) / 2), y: id === 1 ? -1 : 0, matrix };
}

function start(): State {
  const [first, ...queue] = shuffle();
  return {
    arena: Array.from({ length: ROWS }, () => Array(COLS).fill(0)),
    piece: spawn(first), queue, mode: "playing", score: 0, lines: 0,
  };
}

function collide(arena: number[][], piece: Piece) {
  return piece.matrix.some((row, y) => row.some((value, x) =>
    value !== 0 && arena[piece.y + y]?.[piece.x + x] !== 0
  ));
}

function landing(arena: number[][], piece: Piece) {
  let y = piece.y;
  while (!collide(arena, { ...piece, y: y + 1 })) y++;
  return y;
}

function play(state: State, action: Action): State {
  const { arena, piece, mode } = state;
  if (action.type === "restart") return action.state;
  if (mode === "over") return state;
  if (action.type === "toggle") return { ...state, mode: mode === "paused" ? "playing" : "paused" };
  if (mode === "paused") return state;
  if (action.type === "pause") return { ...state, mode: "paused" };

  if (action.type === "move") {
    let x = piece.x;
    const step = Math.sign(action.offset);
    for (let i = 0; i < Math.abs(action.offset); i++) {
      if (collide(arena, { ...piece, x: x + step })) break;
      x += step;
    }
    return { ...state, piece: { ...piece, x } };
  }
  if (action.type === "rotate") {
    // Make a new matrix so rotations never change the next spawn or its preview.
    const size = piece.matrix.length;
    const matrix = piece.matrix.map((row, y) => row.map((_, x) =>
      action.clockwise ? piece.matrix[size - 1 - x][y] : piece.matrix[x][size - 1 - y]
    ));
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [0, -2], [0, 1]]) {
      const rotated = { matrix, x: piece.x + dx, y: piece.y + dy };
      if (!collide(arena, rotated)) return { ...state, piece: rotated };
    }
    return state;
  }
  if (action.type !== "drop" && action.type !== "soft" && action.type !== "tick") return state;

  const below = { ...piece, y: piece.y + 1 };
  if (action.type !== "drop" && !collide(arena, below)) {
    return { ...state, piece: below, score: state.score + Number(action.type === "soft") };
  }

  const end = action.type === "drop" ? landing(arena, piece) : piece.y;
  const merged = arena.map(row => row.slice());
  piece.matrix.forEach((row, y) => row.forEach((value, x) => {
    if (value) merged[end + y][piece.x + x] = value;
  }));

  // Clear complete rows before checking whether the next piece fits.
  const remaining = merged.filter(row => row.includes(0));
  const cleared = ROWS - remaining.length;
  while (remaining.length < ROWS) remaining.unshift(Array(COLS).fill(0));
  const [next, ...queue] = state.queue;
  const incoming = spawn(next);
  return {
    piece: incoming,
    queue: queue.concat(action.bag ?? []),
    arena: remaining,
    mode: collide(remaining, incoming) ? "over" : "playing",
    score: state.score + 2 * (end - piece.y) + [0, 10, 30, 70, 150][cleared],
    lines: state.lines + cleared,
  };
}

function Tiles({ matrix, ghost = false }: { matrix: number[][]; ghost?: boolean }) {
  return matrix.map((row, y) => row.map((value, x) => value ? (
    <rect key={y * COLS + x} x={x + 0.06} y={y + 0.06} width=".88" height=".88" rx=".14"
      fill={COLORS[value]} fillOpacity={ghost ? 0.08 : 1}
      stroke={COLORS[value]} strokeWidth={ghost ? 0.05 : 0} strokeOpacity=".75" />
  ) : null));
}

export function TetrisGame({ onExit }: { onExit: () => void }) {
  const [state, dispatch] = useReducer(play, undefined, start);
  const { piece, arena, queue, mode, score, lines } = state;
  const playing = mode === "playing";
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const next = SHAPES[queue[0]].filter(row => row.some(Boolean));
  const speed = Math.max(125, 900 - Math.floor(lines / 5) * 85);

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
    const timer = window.setTimeout(() => {
      dispatch({ type: "tick", bag: queue.length === 1 ? shuffle() : undefined });
    }, speed);
    return () => clearTimeout(timer);
  }, [playing, speed, queue, piece.y]);

  function act(action: Action) {
    board.current?.focus({ preventScroll: true });
    dispatch(action);
  }
  function toggle() {
    act(mode === "over" ? { type: "restart", state: start() } : { type: "toggle" });
  }
  function drop(type: "drop" | "soft") {
    act({ type, bag: queue.length === 1 ? shuffle() : undefined });
  }

  function keyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (event.target instanceof HTMLButtonElement && (key === " " || key === "enter")) return;
    if (["arrowleft", "arrowright", "arrowdown", "arrowup", " ", "enter", "q", "escape", "r", "x", "z", "p"].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat && !["arrowleft", "arrowright", "arrowdown"].includes(key)) return;
    switch (key) {
      case "escape":
      case "q": event.stopPropagation(); onExit(); break;
      case "p":
      case "enter": toggle(); break;
      case "r": act({ type: "restart", state: start() }); break;
      case "arrowleft": act({ type: "move", offset: -1 }); break;
      case "arrowright": act({ type: "move", offset: 1 }); break;
      case "arrowup":
      case "x":
      case "z": act({ type: "rotate", clockwise: key !== "z" }); break;
      case "arrowdown": drop("soft"); break;
      case " ": if (playing) drop("drop"); else toggle(); break;
    }
  }

  const label = playing ? "Pause" : mode === "paused" ? "Resume" : "Play again";
  return (
    <section className={styles.game} aria-label="Tetris" onKeyDown={keyDown}>
      <div className={`${styles.panel} ${styles.blocks}`}>
        <div className={styles.stats}>
          <span>Score<strong>{score}</strong></span>
          <span>Lines<strong>{lines}</strong></span>
          <span>Next
            <svg className={styles.preview} viewBox={`0 0 ${next[0].length} ${next.length}`} role="img" aria-label={`${" IJLOSTZ"[queue[0]]} piece`}>
              <Tiles matrix={next} />
            </svg>
          </span>
        </div>
        <div className={styles.guide}>
          <p>Drag to move, tap to rotate, swipe down to drop.</p>
          <p className={styles.keys}>
            Fill a row to clear it. Use <strong>← →</strong> to move,
            <strong> ↑</strong> to rotate and <strong>↓</strong> to lower.
            Press <strong>Space</strong> to drop or <strong>P</strong> to pause.
          </p>
        </div>
        <div className={styles.stage} ref={board} tabIndex={0} role="group" aria-label="Block board. Use arrows to move and rotate, space to drop, P to pause."
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY, moved: false };
          }}
          onPointerMove={event => {
            if (!playing || !event.isPrimary || !drag.current) return;
            const cell = event.currentTarget.clientWidth / COLS;
            const offset = Math.trunc((event.clientX - drag.current.x) / cell);
            if (!offset) return;
            act({ type: "move", offset });
            drag.current.x += cell * offset;
            drag.current.moved = true;
          }}
          onPointerCancel={() => { drag.current = null; }}
          onPointerUp={event => {
            if (!event.isPrimary || !drag.current) return;
            const { y, moved } = drag.current;
            drag.current = null;
            if (!playing) toggle();
            else if (event.clientY - y > 36) drop("drop");
            else if (!moved && Math.abs(event.clientY - y) < 10) act({ type: "rotate", clockwise: true });
          }}>
          <svg viewBox="0 0 10 20" aria-hidden="true">
            <defs>
              <pattern id="blocks-grid" width="1" height="1" patternUnits="userSpaceOnUse">
                <rect width="1" height="1" stroke="#202937" strokeWidth=".04" fill="none" />
              </pattern>
            </defs>
            <rect width={COLS} height={ROWS} fill="url(#blocks-grid)" />
            <Tiles matrix={arena} />
            {mode !== "over" && (
              <>
                <g transform={`translate(${piece.x} ${landing(arena, piece)})`}><Tiles matrix={piece.matrix} ghost /></g>
                <g transform={`translate(${piece.x} ${piece.y})`}><Tiles matrix={piece.matrix} /></g>
              </>
            )}
          </svg>
          {!playing && (
            <div className={styles.overlay} role="status">
              <strong>{mode === "paused" ? "Paused" : "Game over"}</strong>
              <span>{mode === "paused" ? "Tap to resume" : `Score ${score}`}</span>
            </div>
          )}
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={toggle} aria-label={label}>
            {playing ? <Pause /> : <Play />} <span>{label}</span>
          </button>
          <button type="button" onClick={mode === "over" ? onExit : () => act({ type: "restart", state: start() })} aria-label={mode === "over" ? "Exit" : "Restart"}>
            {mode === "over" ? <LogOut /> : <RotateCcw />} <span>{mode === "over" ? "Exit" : "Restart"}</span>
          </button>
        </div>
        <div className={styles.controls}>
          <button type="button" disabled={!playing} aria-label="Move left" title="Move left" onClick={() => act({ type: "move", offset: -1 })}><ArrowLeft /></button>
          <button type="button" disabled={!playing} aria-label="Move right" title="Move right" onClick={() => act({ type: "move", offset: 1 })}><ArrowRight /></button>
          <button type="button" disabled={!playing} aria-label="Rotate" title="Rotate" onClick={() => act({ type: "rotate", clockwise: true })}><RotateCw /></button>
          <button type="button" disabled={!playing} aria-label="Lower" title="Lower" onClick={() => drop("soft")}><ArrowDown /></button>
          <button type="button" disabled={!playing} aria-label="Drop" title="Drop" onClick={() => drop("drop")}><ArrowDownToLine /></button>
        </div>
      </div>
    </section>
  );
}
