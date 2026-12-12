export const size = 15;
export type Player = 1 | 2;
export type Match = { board: number[]; moves: number[]; line: number[] };

export function emptyMatch(): Match {
  return { board: Array(size * size).fill(0), moves: [], line: [] };
}

export function turn({ moves }: Match): Player {
  return moves.length % 2 ? 2 : 1;
}

export function finished({ board, moves, line }: Match) {
  return line.length > 0 || moves.length === board.length;
}

export function position(index: number) {
  return String.fromCharCode(65 + index % size) + (1 + Math.floor(index / size));
}

export function adjacent(index: number, dx: number, dy: number) {
  const x = (index % size) + dx;
  const y = Math.floor(index / size) + dy;
  return x >= 0 && x < size && y >= 0 && y < size ? y * size + x : -1;
}

function winningLine(board: number[], index: number) {
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const line = [index];
    for (const sign of [-1, 1]) {
      let i = index;
      while (board[i = adjacent(i, sign * dx, sign * dy)] === board[index]) {
        if (sign === 1) line.push(i);
        else line.unshift(i);
      }
    }
    if (line.length >= 5) return line;
  }
  return [];
}

export function place(game: Match, index: number): Match {
  if (game.board[index] !== 0 || finished(game)) return game;
  const board = game.board.slice();
  board[index] = turn(game);
  return { board, moves: [...game.moves, index], line: winningLine(board, index) };
}

export function undo(game: Match): Match {
  const index = game.moves.at(-1);
  if (index === undefined) return game;
  const board = game.board.slice();
  board[index] = 0;
  return { board, moves: game.moves.slice(0, -1), line: [] };
}

// Keep the existing 2D wire format for opponents running an earlier version.
export function packet(game: Match) {
  const winner = game.line.length ? game.board[game.line[0]] : null;
  return {
    type: game.moves.length ? "move" : "init",
    board: Array.from({ length: size }, (_, row) => game.board.slice(row * size, (row + 1) * size)),
    nextPlayer: winner ?? turn(game),
    winner,
  };
}

// Accept exactly one legal stone. Derive the turn and result locally.
export function receive(game: Match, remote: Player, data: unknown): Match {
  if (!data || typeof data !== "object" || !("type" in data)) return game;
  if (data.type === "reset") return finished(game) ? emptyMatch() : game;
  if (data.type !== "move" || turn(game) !== remote || finished(game) || !("board" in data)) return game;
  const board = data.board;
  if (!Array.isArray(board) || board.length !== size) return game;
  let added = -1;
  for (let y = 0; y < size; y++) {
    const row = board[y];
    if (!Array.isArray(row) || row.length !== size) return game;
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (row[x] === game.board[i]) continue;
      if (added !== -1 || game.board[i] !== 0 || row[x] !== remote) return game;
      added = i;
    }
  }
  return added === -1 ? game : place(game, added);
}
