// A tile's four low bits are its open contacts, clockwise from north.
export const directions = [
  { bit: 1, dx: 0, dy: -1, name: "up" },
  { bit: 2, dx: 1, dy: 0, name: "right" },
  { bit: 4, dx: 0, dy: 1, name: "down" },
  { bit: 8, dx: -1, dy: 0, name: "left" },
];

export function rotate(mask: number, turns: number) {
  const n = turns % 4;
  return ((mask << n) | (mask >> (4 - n))) & 15;
}

export function connectedTiles(tiles: number[], width: number, source: number) {
  const connected = new Set([source]);
  for (const index of connected) {
    for (const { bit, dx, dy } of directions) {
      if (!(tiles[index] & bit)) continue;
      const x = index % width + dx;
      const neighbor = index + dx + dy * width;
      if (x < 0 || x >= width || neighbor < 0 || neighbor >= tiles.length) continue;
      if (tiles[neighbor] & rotate(bit, 2)) connected.add(neighbor);
    }
  }
  return connected;
}

function requiredTurns(mask: number, target: number) {
  for (let turns = 0; turns < 4; turns++) {
    if (rotate(mask, turns) === target) return turns;
  }
  throw new Error("Unreachable tile orientation");
}

// Trace the solution first, then turn individual tiles away from it.
// Every strand after the first branches from an existing contact.
function circuit(name: string, strands: number[][], scramble: string[]) {
  const width = scramble.length;
  const source = strands[0][0];
  const solved: number[] = Array(width * width).fill(0);
  for (const strand of strands) {
    for (let i = 1; i < strand.length; i++) {
      const a = strand[i - 1];
      const b = strand[i];
      const bit = directions.find(({ dx, dy }) => a + dx + dy * width === b)!.bit;
      solved[a] |= bit;
      solved[b] |= rotate(bit, 2);
    }
  }
  const turns = scramble.join("").split("").map(Number);
  const tiles = solved.map((mask, i) => rotate(mask, turns[i]));
  // Each board has one solution, so symmetric wires need at most one turn.
  const target = tiles.reduce((sum, mask, i) => sum + requiredTurns(mask, solved[i]), 0);
  const order = [...connectedTiles(solved, width, source)];
  return { name, width, source, tiles, solved, target, order };
}

export const circuits = [
  circuit("First light", [
    [0, 1, 2, 5, 4, 3, 6, 7, 8],
  ], ["010", "003", "300"]),
  circuit("Signal split", [
    [0, 4, 5, 6, 10, 14, 15, 11, 7, 3, 2, 1],
    [10, 9, 8, 12, 13],
  ], ["0103", "0320", "0101", "3002"]),
  circuit("Switchback", [
    [0, 1, 5, 9, 13, 12, 8, 4],
    [1, 2, 3, 7, 11, 10, 6],
    [13, 14, 15],
  ], ["3230", "1101", "0102", "3213"]),
  circuit("Crosscurrent", [
    [0, 5, 10, 11, 12, 13, 8, 3, 4, 9, 14, 19, 24],
    [5, 6, 1, 2, 7],
    [11, 16, 15, 20, 21, 22, 23, 18, 17],
  ], ["02103", "23131", "13031", "32110", "10102"]),
  circuit("Power grid", [
    [14, 13, 7, 8, 2, 1, 0, 6, 12, 18, 24, 30, 31],
    [14, 15, 9, 3, 4, 5, 11, 17, 16, 10],
    [15, 21, 20, 19, 25, 26, 32, 33, 34, 35, 29],
    [21, 22, 28, 27],
    [22, 23],
  ], ["230110", "113230", "102103", "313202", "210321", "103103"]),
];

export function readCircuit(level: number, history: number[]) {
  const { width, source, tiles, order, solved } = circuits[level];
  const turns = tiles.map(() => 0);
  for (const index of history) turns[index]++;
  const masks = tiles.map((mask, i) => rotate(mask, turns[i]));
  const powered = [...connectedTiles(masks, width, source)];
  // Work outwards from the source, showing only the nearest broken connection.
  const index = order.find(i => masks[i] !== solved[i]);
  const hint = index === undefined ? null : {
    index,
    turns: requiredTurns(masks[index], solved[index]),
  };
  return { turns, masks, powered, hint, won: powered.length === tiles.length };
}
