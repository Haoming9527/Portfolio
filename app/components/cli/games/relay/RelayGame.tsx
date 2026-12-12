"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Check, Lightbulb, RotateCcw, Undo2, Zap } from "lucide-react";
import { circuits, directions, readCircuit } from "./relay";
import styles from "./RelayGame.module.css";

function Wire({ mask, turns, source }: { mask: number; turns: number; source: boolean }) {
  const contacts = directions.filter(({ bit }) => mask & bit);
  const point = ({ dx, dy }: typeof contacts[number], r = 50) => `${50 + dx * r} ${50 + dy * r}`;
  const [a, b] = contacts;
  const path = contacts.length === 2 && !source
    ? `M${point(a)} L${point(a, 18)} Q50 50 ${point(b, 18)} L${point(b)}`
    : contacts.map(contact => `M50 50 L${point(contact)}`).join(" ");

  return (
    <>
      <svg aria-hidden viewBox="0 0 100 100" className={styles.wire}
        style={{ transform: `rotate(${turns * 90}deg)` }}>
        <path d={path} />
        {contacts.length !== 2 && !source && (
          <circle cx="50" cy="50" r={contacts.length === 1 ? 11 : 7} />
        )}
      </svg>
      {source && <span className={styles.source}><Zap fill="currentColor" aria-hidden /></span>}
    </>
  );
}

function run(level: number, history: number[] = [], best?: number) {
  const state = readCircuit(level, history);
  return {
    ...state,
    history,
    best: state.won ? Math.min(best ?? Infinity, history.length) : best,
  };
}

export function RelayGame() {
  const [level, setLevel] = useState(0);
  const [runs, setRuns] = useState(() => circuits.map((_, i) => run(i)));
  const [highlight, setHighlight] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const { width, source, tiles, name, target } = circuits[level];
  const { history, best, masks, turns, powered, hint, won } = runs[level];
  const guided = hint && hint.index === highlight;
  const moves = history.length;
  const remaining = runs.findIndex((state, i) => i > level && !state.won);
  const nextLevel = remaining === -1 ? runs.findIndex(state => !state.won) : remaining;

  function focusTile(index: number) {
    board.current?.querySelectorAll("button")[index]?.focus();
  }

  useEffect(() => {
    if (won) next.current?.focus();
    else focusTile(0);
  }, [level, won]);

  function selectLevel(index: number) {
    setHighlight(null);
    setLevel(index);
  }

  function update(sequence: number[], keepHint = false) {
    setRuns(runs.map((state, i) => i === level ? run(i, sequence, best) : state));
    if (!keepHint) setHighlight(null);
  }

  function undo() {
    if (!moves || won) return;
    update(history.slice(0, -1));
    focusTile(history[moves - 1]);
  }

  function giveHint() {
    if (!hint) return;
    setHighlight(hint.index);
    focusTile(hint.index);
  }

  function shortcuts(event: KeyboardEvent) {
    if (won || event.altKey || event.shiftKey) return;
    const key = event.key.toLowerCase();
    const modifier = event.ctrlKey || event.metaKey;
    if (modifier ? key === "z" : key === "u") {
      event.preventDefault();
      undo();
    } else if (!modifier && key === "h") {
      giveHint();
    }
  }

  function navigate(event: KeyboardEvent, index: number) {
    const direction = directions.find(({ name }) => event.key.toLowerCase() === `arrow${name}`);
    if (!direction) return;
    event.preventDefault();
    const x = index % width + direction.dx;
    const y = Math.floor(index / width) + direction.dy;
    if (x >= 0 && x < width && y >= 0 && y < width) focusTile(x + y * width);
  }

  return (
    <section className={styles.game} aria-label="Relay circuit puzzle" onKeyDown={shortcuts}>
      <div className={styles.panel}>
        <div className={styles.intro}>
          <div className={styles.heading}>
            <h2>{name}</h2>
            <span>Level {level + 1} / {circuits.length}</span>
          </div>
          <div className={styles.levels} role="group" aria-label="Select level">
            {circuits.map((circuit, i) => (
              <button key={circuit.name} type="button" aria-pressed={level === i}
                aria-label={`Level ${i + 1}. ${circuit.name}.${runs[i].won ? " Completed." : ""}`}
                title={circuit.name} onClick={() => selectLevel(i)}>
                {runs[i].won ? <Check size={17} aria-hidden /> : i + 1}
              </button>
            ))}
          </div>
          <p>Turn each tile clockwise to connect every wire to the bolt.</p>
        </div>
        <div
          className={styles.board}
          ref={board}
          role="group"
          aria-label="Circuit. Move with arrow keys. Rotate with Enter or Space. Press H for a hint or U to undo."
          data-won={won}
          style={{ gridTemplateColumns: `repeat(${width}, 1fr)` }}
        >
          {masks.map((mask, index) => {
            const order = powered.indexOf(index);
            const ports = directions.filter(({ bit }) => mask & bit).map(({ name }) => name).join(", ");
            const status = source === index ? "Source" : order >= 0 ? "Powered" : "Disconnected";
            return (
              <button
                key={`${level}-${index}`}
                type="button"
                disabled={won}
                data-powered={order >= 0}
                data-hint={(guided && index === highlight) || undefined}
                tabIndex={focus === index ? 0 : -1}
                aria-label={`Row ${Math.floor(index / width) + 1}, column ${index % width + 1}. ${status}. Contacts ${ports}. Rotate.`}
                onFocus={() => setFocus(index)}
                onKeyDown={event => navigate(event, index)}
                onClick={() => update([...history, index], hint?.index === index && hint.turns > 1)}
              >
                <Wire mask={tiles[index]} turns={turns[index]} source={source === index} />
                {order >= 0 && (
                  <span className={styles.charge} style={{ animationDelay: `${order * 12}ms` }} />
                )}
              </button>
            );
          })}
        </div>
        <div className={styles.stats} role="status" aria-atomic="true">
          <div>
            <strong>{won ? (nextLevel < 0 ? "All circuits complete" : "Circuit complete") : `${powered.length} / ${tiles.length} powered`}</strong>
            <span>{moves} {moves === 1 ? "move" : "moves"}</span>
          </div>
          <div className={styles.meter}>
            <span style={{ transform: `scaleX(${powered.length / tiles.length})` }} />
          </div>
          {guided ? (
            <p className={styles.tip}>Turn the outlined tile {["", "once", "twice", "three times"][hint.turns]}.</p>
          ) : (
            <div>
              <span>{won && moves === target ? "Perfect circuit" : `Target ${target} moves`}</span>
              {best && <span>Best {best}</span>}
            </div>
          )}
        </div>
        <div className={styles.actions}>
          {won ? (
            <button type="button" className={styles.next} ref={next} onClick={() => {
              if (nextLevel >= 0) selectLevel(nextLevel);
              else {
                setRuns(runs.map((state, i) => run(i, [], state.best)));
                selectLevel(0);
              }
            }}>
              {nextLevel < 0 ? "Play again" : "Next level"} <ArrowRight size={16} aria-hidden />
            </button>
          ) : (
            <>
              <button type="button" onClick={undo} disabled={!moves} title="Undo (U)" aria-keyshortcuts="U">
                <Undo2 size={15} aria-hidden /> Undo
              </button>
              <button type="button" onClick={giveHint} title="Hint (H)" aria-keyshortcuts="H">
                <Lightbulb size={15} aria-hidden /> Hint
              </button>
            </>
          )}
          <button type="button" onClick={() => { update([]); focusTile(0); }}>
            <RotateCcw size={15} aria-hidden /> Restart
          </button>
        </div>
        <p className={styles.keys}>Arrow keys to move. Space to turn.</p>
      </div>
    </section>
  );
}
