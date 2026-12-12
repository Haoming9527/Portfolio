"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, Copy, Radio, RotateCcw, Undo2, Users } from "lucide-react";
import { adjacent, emptyMatch, finished, place, position, size, turn, undo } from "./gomoku";
import { useGomokuRoom, type Mode } from "./useGomokuRoom";
import styles from "./GomokuGame.module.css";

const names = ["Empty", "Black", "White"];
const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};
const center = Math.floor(size * size / 2);

function Grid({ count, line }: { count: number; line: number[] }) {
  const end = count - 1;
  const start = line[0];
  const finish = line[line.length - 1];
  return (
    <svg className={styles.grid} viewBox={`-0.5 -0.5 ${count} ${count}`} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={`M0 ${i}H${end}M${i} 0V${end}`} stroke="currentColor" strokeWidth=".035" />
      ))}
      {(count === size ? [48, 56, center, 168, 176] : []).map(i => (
        <circle key={i} cx={i % count} cy={Math.floor(i / count)} r=".095" fill="#a9bed0" />
      ))}
      {line.length > 0 && (
        <line x1={start % count} y1={Math.floor(start / count)}
          x2={finish % count} y2={Math.floor(finish / count)}
          pathLength="1" stroke="var(--mint)" strokeWidth=".14" />
      )}
    </svg>
  );
}

function Preview() {
  const line = [36, 30, 24, 18, 12];
  return (
    <div className={styles.preview} aria-hidden>
      <Grid count={7} line={line} />
      {Array.from({ length: 49 }, (_, i) => (
        <span key={i} className={styles.point} data-winning={line.includes(i)}
          data-stone={line.includes(i) ? 1 : [15, 16, 31, 26].includes(i) ? 2 : 0} />
      ))}
    </div>
  );
}

function Waiting({ id, host, cancel }: { id: string; host: boolean; cancel: () => void }) {
  const [copy, setCopy] = useState<"idle" | "copied" | "manual">("idle");
  const code = useRef<HTMLInputElement>(null);
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(id);
      setCopy("copied");
    } catch {
      code.current?.select();
      setCopy("manual");
    }
  }
  return (
    <div className={styles.wait}>
      <Radio size={32} aria-hidden />
      <h2 role="status">{host ? (id ? "Invite a player" : "Creating room…") : "Joining room…"}</h2>
      {id && (
        <>
          <p>Share this room code. You’ll play Black when your opponent joins.</p>
          <div className={styles.row}>
            <input ref={code} value={id} readOnly aria-label="Your room code"
              onFocus={event => event.target.select()} />
            <button type="button" onClick={copyCode}>
              {copy === "copied" ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
              {copy === "copied" ? "Copied" : "Copy"}
            </button>
          </div>
          <p role="status">{copy === "manual" ? "Select the code and copy it manually." : "Waiting for White to join…"}</p>
        </>
      )}
      <button autoFocus type="button" onClick={cancel}>Cancel</button>
    </div>
  );
}

function Play({ mode, code, leave }: { mode: Mode; code: string; leave: (error?: string) => void }) {
  const [game, setGame] = useState(emptyMatch);
  const [cursor, setCursor] = useState(center);
  const [preview, setPreview] = useState<number | null>(null);
  const touch = useRef(false);
  const board = useRef<HTMLDivElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const { id, ready, send } = useGomokuRoom(mode, code, setGame, leave);
  const local = mode === "local";
  const mine = mode === "host" ? 1 : 2;
  const player = turn(game);
  const last = game.moves.at(-1);
  const over = finished(game);
  const allowed = !over && (local || mine === player);
  const winner = game.board[game.line[0]];
  const status = over ? (winner ? `${names[winner]} wins` : "Draw")
    : local ? `${names[player]}’s turn` : allowed ? "Your turn" : "Opponent’s turn";

  function focusAt(index: number) {
    board.current?.querySelectorAll("button")[index]?.focus();
  }

  useEffect(() => {
    if (over) replay.current?.focus();
    else if (ready) focusAt(center);
  }, [ready, over]);

  if (!ready) return <Waiting id={id} host={mode === "host"} cancel={() => leave()} />;

  function play(i: number, confirm = true) {
    if (!allowed || game.board[i]) return;
    if (!confirm && preview !== i) {
      setPreview(i);
      return;
    }
    const next = place(game, i);
    setPreview(null);
    setGame(next);
    void send(next);
    focusAt(i);
  }

  function navigate(event: KeyboardEvent, i: number) {
    const delta = arrows[event.key];
    if (!delta) return;
    event.preventDefault();
    const target = adjacent(i, ...delta);
    if (target !== -1) {
      setPreview(null);
      focusAt(target);
    }
  }

  return (
    <div className={styles.arena}>
      <div className={styles.info}>
        <div role="status" aria-atomic="true">
          <p className={styles.mode}>{local ? "Local play" : `You play ${names[mine]}`}</p>
          <h2><span className={styles.badge} data-stone={winner || player} />{status}</h2>
          <p>{last === undefined ? "Black plays first." : `Move ${game.moves.length} at ${position(last)}`}</p>
        </div>
        {id && <small>Room {id}</small>}
      </div>
      <div className={styles.board} role="group" aria-label="Gomoku board. Use arrow keys to move and Space or Enter to place."
        data-turn={player} ref={board}>
        <Grid count={size} line={game.line} />
        {game.board.map((stone, i) => (
          <button
            key={i}
            type="button"
            tabIndex={i === cursor ? 0 : -1}
            className={styles.point}
            data-stone={stone}
            data-last={last === i}
            data-winning={game.line.includes(i)}
            data-preview={preview === i}
            aria-disabled={!allowed || !!stone}
            aria-label={`${position(i)}, ${names[stone]}${last === i ? ", last move" : ""}`}
            onPointerDown={event => { touch.current = event.pointerType !== "mouse"; }}
            onFocus={() => setCursor(i)}
            onKeyDown={event => navigate(event, i)}
            onClick={event => play(i, !event.detail || !touch.current)}
          />
        ))}
      </div>
      <div className={styles.help}>
        {preview !== null ? (
          <button type="button" className={styles.primary} onClick={() => play(preview)}>
            Place at {position(preview)}
          </button>
        ) : over ? (
          <button type="button" ref={replay} className={styles.primary} onClick={() => {
            const fresh = emptyMatch();
            setGame(fresh);
            void send(fresh);
          }}>
            <RotateCcw size={16} aria-hidden /> Rematch
          </button>
        ) : (
          <p>
            <span className={styles.mouse}>Click an intersection, or move with arrows and press Space.</span>
            <span className={styles.touch}>Tap a point to preview. Tap again to place.</span>
          </p>
        )}
      </div>
      <div className={styles.row}>
        {local && <button type="button" disabled={last === undefined} onClick={() => {
          setPreview(null);
          setGame(undo(game));
          if (last !== undefined) focusAt(last);
        }}><Undo2 size={15} aria-hidden /> Undo</button>}
        <button type="button" onClick={() => leave()}>Lobby</button>
      </div>
    </div>
  );
}

export function GomokuGame({ onExit }: { onExit: () => void }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const leave = useCallback((reason = "") => {
    setMode(null);
    setError(reason);
  }, []);
  const trimmed = code.trim();
  const room = /^[a-z2-9]{10}$/i.test(trimmed) ? trimmed.toUpperCase() : trimmed;
  return (
    <section className={styles.game} aria-label="Gomoku" onKeyDown={event => {
      if (event.key === "q" && !(event.target instanceof HTMLInputElement) && !event.metaKey && !event.ctrlKey) onExit();
    }}>
      {mode ? <Play mode={mode} code={room} leave={leave} /> : (
        <div className={styles.lobby}>
          <div className={styles.choices}>
            <h2>Five in a row</h2>
            <p>Black starts. Take turns placing stones. Connect five across, down or diagonally to win.</p>
            <button type="button" className={styles.primary} autoFocus onClick={() => setMode("local")}>
              <Users size={17} aria-hidden /> Play locally
            </button>
            <button type="button" onClick={() => setMode("host")}>
              <Radio size={17} aria-hidden /> Host online
            </button>
            <form className={styles.row} onSubmit={event => {
              event.preventDefault();
              if (room) setMode("client");
            }}>
              <input value={code} onChange={event => setCode(event.target.value)} placeholder="Room code"
                autoComplete="off" autoCapitalize="off" spellCheck={false} required aria-label="Room code" />
              <button type="submit" disabled={!room}>Join</button>
            </form>
            {error && <p role="alert">{error}</p>}
            <button type="button" className={styles.exit} onClick={onExit}>Exit game</button>
          </div>
          <Preview />
        </div>
      )}
    </section>
  );
}
