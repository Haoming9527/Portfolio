"use client";

import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import {
  ArrowLeft, ChevronRight, Loader2, Maximize2, Minimize2, Minus, Terminal, X,
} from "lucide-react";
import { useCli } from "./CliContext";
import { useCliLogic, AVAILABLE_GAMES } from "./useCliLogic";
import { MatrixRain } from "./MatrixRain";

function LoadingGame() {
  return <div role="status" className="grid h-full place-items-center text-sm">Loading game…</div>;
}

const RelayGame = lazy(() => import("./games/relay/RelayGame").then(mod => ({ default: mod.RelayGame })));
const SnakeGame = lazy(() => import("./games/snake/SnakeGame").then(mod => ({ default: mod.SnakeGame })));
const TetrisGame = lazy(() => import("./games/tetris/TetrisGame").then(mod => ({ default: mod.TetrisGame })));
const AsteroidsGame = lazy(() => import("./games/asteroids/AsteroidsGame").then(mod => ({ default: mod.AsteroidsGame })));
const GomokuGame = lazy(() => import("./games/gomoku/GomokuGame").then(mod => ({ default: mod.GomokuGame })));

const gameSizes: Record<string, [number, number]> = {
  relay: [360, 470],
  snake: [360, 470],
  tetris: [400, 620],
  asteroids: [340, 460],
  gomoku: [550, 620],
};

const iconButton = "grid size-9 place-items-center cursor-pointer rounded-md text-[#c6ccd3] hover:bg-white/10 hover:text-white";

function viewportSize() {
  return {
    width: window.visualViewport?.width ?? window.innerWidth,
    height: window.visualViewport?.height ?? window.innerHeight,
    top: window.visualViewport?.offsetTop ?? 0,
    left: window.visualViewport?.offsetLeft ?? 0,
  };
}

type Rect = { width: number; height: number; x: number; y: number };
type Drag = Rect & { edge: string; screenX: number; screenY: number };

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function CliTerminal() {
  const { isOpen, closeCli, isMinimized, setIsMinimized } = useCli();
  const {
    input, setInput, history, welcome, currentPath, handleKeyDown, handleCommand, awaitingAnswer,
    isLoading, promptLabel, isMatrix, activeGame, setActiveGame,
  } = useCliLogic();
  const [maximized, setMaximized] = useState(false);
  const [viewport, setViewport] = useState(viewportSize);
  const [rect, setRect] = useState<Rect | null>(null);
  const drag = useRef<Drag | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const exitGame = useCallback(() => setActiveGame(null), [setActiveGame]);

  useEffect(() => {
    const refresh = () => setViewport(viewportSize());
    window.addEventListener("resize", refresh);
    window.visualViewport?.addEventListener("resize", refresh);
    window.visualViewport?.addEventListener("scroll", refresh);
    return () => {
      window.removeEventListener("resize", refresh);
      window.visualViewport?.removeEventListener("resize", refresh);
      window.visualViewport?.removeEventListener("scroll", refresh);
    };
  }, []);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || !isOpen || isMinimized) return;
    element.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = overflow;
    };
  }, [isOpen, isMinimized]);

  useEffect(() => {
    if (isMinimized || activeGame || isLoading) return;
    inputRef.current?.focus({ preventScroll: true });
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [activeGame, history, isMinimized, isLoading]);

  const margin = maximized ? 0 : 10;
  const maxW = Math.max(0, viewport.width - margin * 2);
  const maxH = Math.max(0, viewport.height - margin * 2);
  const [gameW, gameH] = gameSizes[activeGame ?? ""] ?? [400, 280];
  const minW = Math.min(gameW, maxW);
  const minH = Math.min(gameH, maxH);
  const width = maximized ? maxW : clamp(rect?.width ?? 740, minW, maxW);
  const preferredHeight = activeGame && (width < 602 || activeGame === "asteroids") ? 660 : 500;
  const height = maximized ? maxH : clamp(rect?.height ?? preferredHeight, minH, maxH);
  const showGuide = welcome && height >= 470 && width >= 340;
  const x = clamp(rect?.x ?? (viewport.width - width) / 2, margin, viewport.width - width - margin);
  const y = clamp(rect?.y ?? (viewport.height - height) / 2, margin, viewport.height - height - margin);

  function startDrag(event: PointerEvent, edge: string) {
    if (maximized || event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x, y, width, height, edge, screenX: event.clientX, screenY: event.clientY };
  }

  function move(event: PointerEvent) {
    const start = drag.current;
    if (!start) return;
    const dx = event.clientX - start.screenX;
    const dy = event.clientY - start.screenY;
    const { edge } = start;
    if (!edge) {
      setRect({
        width, height,
        x: clamp(start.x + dx, margin, viewport.width - width - margin),
        y: clamp(start.y + dy, margin, viewport.height - height - margin),
      });
      return;
    }
    const right = start.x + start.width;
    const bottom = start.y + start.height;
    const x1 = edge.includes("w") ? clamp(start.x + dx, margin, right - minW) : start.x;
    const y1 = edge.includes("n") ? clamp(start.y + dy, margin, bottom - minH) : start.y;
    const x2 = edge.includes("e") ? clamp(right + dx, x1 + minW, viewport.width - margin) : right;
    const y2 = edge.includes("s") ? clamp(bottom + dy, y1 + minH, viewport.height - margin) : bottom;
    setRect({ x: x1, y: y1, width: x2 - x1, height: y2 - y1 });
  }

  if (!isOpen) return null;

  return (
    <>
      <dialog
        ref={dialog}
        aria-label="Haoming’s terminal"
        className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none overflow-hidden bg-transparent text-[#f5f9ff] backdrop:bg-[#0c1019]/50 backdrop:backdrop-blur-[4px]"
        onClick={event => {
          if (event.target === event.currentTarget && !activeGame) closeCli();
        }}
        onKeyDown={event => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          if (activeGame) exitGame();
          else closeCli();
        }}
        onCancel={event => {
          event.preventDefault();
          if (activeGame) exitGame();
          else closeCli();
        }}
      >
        <div
          style={{ left: x + viewport.left, top: y + viewport.top, width, height }}
          className={`absolute flex flex-col overflow-hidden border border-white/15 bg-[#17191c] shadow-2xl [color-scheme:dark] ${maximized ? "" : "rounded-2xl"}`}
          onPointerMove={move}
          onLostPointerCapture={() => { drag.current = null; }}
        >
          {!maximized && ["n", "e", "s", "w", "ne", "nw", "se", "sw"].map(edge => (
            <div
              key={edge}
              className="absolute z-50 touch-none"
              style={{
                cursor: `${edge}-resize`,
                top: edge.includes("s") ? undefined : 0,
                bottom: edge.includes("s") ? 0 : undefined,
                left: edge.includes("e") ? undefined : 0,
                right: edge.includes("e") ? 0 : undefined,
                width: edge.length > 1 ? 12 : "ns".includes(edge) ? "100%" : 4,
                height: edge.length > 1 ? 12 : "ew".includes(edge) ? "100%" : 4,
              }}
              onPointerDown={event => startDrag(event, edge)}
            />
          ))}
          <div
            className="flex h-13 shrink-0 touch-none items-center justify-between gap-2 border-b border-white/10 bg-[#222529] px-2 select-none"
            onPointerDown={event => startDrag(event, "")}
            onDoubleClick={event => {
              if (!(event.target as HTMLElement).closest("button")) setMaximized(!maximized);
            }}
          >
            {activeGame ? (
              <button
                type="button"
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-[#c6ccd3] hover:bg-white/10 hover:text-white"
                onClick={exitGame}
                title="Return to terminal (Esc)"
              >
                <ArrowLeft size={16} /> Terminal
              </button>
            ) : (
              <div className="flex min-w-0 items-center gap-2 pl-2">
                <Terminal size={17} className="shrink-0 text-[#a9b3ff]" />
                <span className="truncate font-mono text-sm text-[#c6ccd3]">{currentPath}</span>
              </div>
            )}
            {activeGame && <span className="truncate text-sm font-semibold capitalize">{activeGame}</span>}
            <div className="flex items-center">
              {(!activeGame || activeGame === "relay") && (
                <button type="button" title="Minimize terminal" aria-label="Minimize terminal" className={iconButton} onClick={() => setIsMinimized(true)}>
                  <Minus size={16} />
                </button>
              )}
              <button
                type="button" className={iconButton} onClick={() => setMaximized(!maximized)}
                title={maximized ? "Restore window" : "Maximize terminal"}
                aria-label={maximized ? "Restore window" : "Maximize terminal"}
              >
                {maximized ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
              <button type="button" title="Close terminal" aria-label="Close terminal" className={iconButton} onClick={closeCli}>
                <X size={18} />
              </button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1">
            {activeGame === "games" && (
              <section className="h-full overflow-y-auto bg-[#14181e] p-5 text-white sm:px-8" aria-label="Games">
                <h2 className="mb-5 text-2xl font-semibold tracking-tight">Choose a game</h2>
                {Object.entries(AVAILABLE_GAMES).map(([name, game]) => (
                  <button
                    key={name}
                    type="button"
                    className="group flex min-h-16 w-full items-center justify-between gap-3 border-t border-white/15 py-3 text-left hover:text-[#81f6dc] focus-visible:text-[#81f6dc]"
                    onClick={() => void handleCommand(`game ${name}`)}
                  >
                    <span className="flex flex-col sm:flex-row sm:items-center sm:gap-6">
                      <span className="w-28 text-lg font-semibold capitalize">{name}</span>
                      <span className="text-sm text-[#b6c5d8]">{game.description}</span>
                    </span>
                    <ChevronRight aria-hidden className="size-5 shrink-0 text-[#81f6dc] transition-transform group-hover:translate-x-1" />
                  </button>
                ))}
              </section>
            )}
            <Suspense fallback={<LoadingGame />}>
              {activeGame === "relay" && <RelayGame />}
              {activeGame === "snake" && <SnakeGame onExit={exitGame} />}
              {activeGame === "tetris" && <TetrisGame onExit={exitGame} />}
              {activeGame === "asteroids" && <AsteroidsGame onExit={exitGame} />}
              {activeGame === "gomoku" && <GomokuGame onExit={exitGame} />}
            </Suspense>
            {!activeGame && (
              <div className="flex h-full flex-col font-mono text-sm">
                {isMatrix && !isMinimized && (
                  <div className="pointer-events-none absolute inset-0 opacity-55">
                    <MatrixRain />
                  </div>
                )}
                <div
                  className="relative flex-1 overflow-y-auto overscroll-contain p-5 leading-6 break-words text-[#d0d7df] sm:px-7 sm:py-6"
                  ref={scrollRef}
                  onClick={event => {
                    if (!(event.target as HTMLElement).closest("button") && !window.getSelection()?.toString()) inputRef.current?.focus();
                  }}
                >
                  <div role="log" className="space-y-1 whitespace-pre-wrap">
                    {history.map((line, i) => (
                      <div key={i} className={line.includes(" $ ") ? "mt-4 text-[#b3baff]" : ""}>{line}</div>
                    ))}
                  </div>
                  {isLoading && (
                    <div role="status" className="mt-3 flex items-center gap-2">
                      <Loader2 className="size-4 motion-safe:animate-spin" /> Loading…
                    </div>
                  )}
                </div>
                {!isLoading && !awaitingAnswer && (
                  <div className="relative px-4 pb-4 sm:px-7">
                    <button
                      type="button"
                      aria-label="help"
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/20 px-3 text-sm text-[#ecf0fa] hover:bg-white/10"
                      onClick={() => { setInput(""); void handleCommand("help"); }}
                    >
                      <ChevronRight aria-hidden size={14} /> help
                      {showGuide && <span className="ml-2 font-sans text-[#c0c9da]">Show all commands</span>}
                    </button>
                  </div>
                )}
                <div className="relative flex shrink-0 items-center gap-3 border-t border-white/10 bg-[#1d2024] px-5 py-4 text-base sm:px-7">
                  <span className="shrink-0 font-semibold whitespace-nowrap text-[#b3baff] select-none">{promptLabel}</span>
                  <input
                    ref={inputRef}
                    type="text"
                    aria-label="Terminal command"
                    autoCapitalize="none"
                    placeholder={awaitingAnswer ? "y / n" : "Type a command"}
                    value={input}
                    onChange={event => setInput(event.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                    className="min-w-0 flex-1 border-none bg-transparent text-[#f5f9ff] caret-[#98a2ff] outline-none placeholder:text-[#96a1ac]"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </dialog>
      {isMinimized && (
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="fixed bottom-4 left-4 z-[120] flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-[#17191c] px-4 text-sm text-[#f5f9ff] shadow-xl hover:bg-[#2b2e32]"
          aria-label="Restore terminal"
        >
          <Terminal size={18} className="text-[#a9b3ff]" />
          {activeGame === "relay" ? "Relay" : "Terminal"}
        </button>
      )}
    </>
  );
}
