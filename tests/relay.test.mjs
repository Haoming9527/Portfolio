import assert from "node:assert/strict";
import test from "node:test";
import { circuits, connectedTiles, readCircuit, rotate } from "../app/components/cli/games/relay/relay.ts";

test("clockwise turns wrap west back to north", () => {
  assert.equal(rotate(8, 1), 1);
  assert.equal(rotate(9, 1), 3);
  for (let mask = 1; mask <= 15; mask++) {
    assert.equal(rotate(mask, 4), mask);
  }
});

test("power needs matching contacts and cannot wrap to the next row", () => {
  assert.deepEqual([...connectedTiles([2, 8, 1, 1], 2, 0)], [0, 1]);
  assert.deepEqual([...connectedTiles([2, 4, 1, 1], 2, 0)], [0]);
  assert.deepEqual([...connectedTiles([1, 2, 8, 1], 2, 1)], [1]);
});

// Search left to right, checking contacts against the two already placed
// neighbors. This also catches disconnected strands in newly added boards.
function countSolutions(tiles, width, source, board = []) {
  const i = board.length;
  if (i === tiles.length) return Number(connectedTiles(board, width, source).size === i);
  const left = i % width > 0 && Boolean(board[i - 1] & 2);
  const above = i >= width && Boolean(board[i - width] & 4);
  const orientations = new Set([0, 1, 2, 3].map(n => rotate(tiles[i], n)));
  let count = 0;
  for (const tile of orientations) {
    if (Boolean(tile & 8) !== left || Boolean(tile & 1) !== above) continue;
    if ((tile & 2) && (i + 1) % width === 0) continue;
    if ((tile & 4) && i + width >= tiles.length) continue;
    count += countSolutions(tiles, width, source, [...board, tile]);
  }
  return count;
}

for (const [level, { name, tiles, width, source, target }] of circuits.entries()) {
  test(`${name} starts disconnected and has exactly one solution`, () => {
    assert.equal(tiles.length, width * width);
    assert.ok(connectedTiles(tiles, width, source).size < tiles.length);
    assert.equal(countSolutions(tiles, width, source), 1);
  });

  test(`${name} hints lead to the target without redundant turns`, () => {
    const history = [];
    while (history.length < target) {
      const { hint, won, masks } = readCircuit(level, history);
      assert.equal(won, false);
      assert.ok(hint && hint.turns >= 1 && hint.turns <= 3);
      const mask = masks[hint.index];
      if (rotate(mask, 2) === mask) assert.equal(hint.turns, 1);
      history.push(hint.index);
    }
    const result = readCircuit(level, history);
    assert.equal(result.won, true);
    assert.equal(result.hint, null);
    assert.equal(result.powered.length, tiles.length);
    const undone = readCircuit(level, history.slice(0, -1));
    assert.equal(undone.won, false);
    assert.deepEqual(undone.hint, { index: history.at(-1), turns: 1 });
  });
}

test("undo restores the previous rotation and feed, even after a full turn", () => {
  const original = readCircuit(0, [1]);
  const history = [1, 5, 5, 5, 5];
  const rotated = readCircuit(0, history);
  assert.deepEqual(rotated.masks, original.masks);
  assert.deepEqual(rotated.powered, original.powered);
  assert.equal(rotated.turns[5], 4);
  const undone = readCircuit(0, history.slice(0, -1));
  assert.equal(undone.turns[5], 3);
  assert.notDeepEqual(undone.masks, original.masks);
});
