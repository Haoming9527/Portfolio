import assert from "node:assert/strict";
import test from "node:test";
import { adjacent, emptyMatch, finished, packet, place, position, receive, size, turn, undo } from "../app/components/cli/games/gomoku/gomoku.ts";

const play = moves => moves.reduce(place, emptyMatch());

test("cursor and lines never wrap past the board edges", () => {
  assert.equal(position(112), "H8");
  assert.equal(position(224), "O15");
  assert.equal(adjacent(14, 1, 0), -1);
  assert.equal(adjacent(15, -1, 0), -1);
  assert.equal(adjacent(0, 0, -1), -1);
  assert.equal(adjacent(224, 0, 1), -1);
  assert.equal(adjacent(112, 1, 1), 128);
  assert.equal(finished(play([12, 84, 13, 32, 14, 65, 15, 197, 16])), false);
});

for (const line of [[0, 1, 2, 3, 4], [14, 29, 44, 59, 74], [160, 176, 192, 208, 224], [60, 46, 32, 18, 4]]) {
  test(`five from ${position(line[0])} to ${position(line[4])} wins even with the middle stone played last`, () => {
    const game = play([line[0], 120, line[1], 80, line[3], 86, line[4], 216, line[2]]);
    assert.deepEqual(game.line, line);
    assert.equal(finished(game), true);
    assert.equal(place(game, 3), game);
    const previous = undo(game);
    assert.equal(turn(previous), 1);
    assert.equal(finished(previous), false);
    assert.deepEqual(place(previous, line[2]), game);
  });
}

test("freestyle overlines win and local undo preserves move order", () => {
  const game = play([40, 1, 50, 2, 64, 3, 120, 5, 84, 6, 146, 4]);
  assert.deepEqual(game.line, [1, 2, 3, 4, 5, 6]);
  assert.equal(packet(game).winner, 2);
  assert.equal(turn(undo(game)), 2);
  assert.equal(place(undo(game), 1).moves.length, 11);
});

test("a full board without a line ends in a draw", () => {
  const stones = [[], []];
  for (let i = 0; i < size * size; i++) {
    const group = (Math.floor(i / size) + Math.floor((i % size) / 2)) % 2;
    stones[group].push(i);
  }
  const moves = stones[0].flatMap((black, i) => [black, stones[1][i]]).slice(0, size * size);
  const draw = play(moves);
  assert.equal(draw.moves.length, size * size);
  assert.deepEqual(draw.line, []);
  assert.equal(finished(draw), true);
  assert.equal(packet(draw).winner, null);
});

test("two peers alternate legal moves and rematch in sync", () => {
  let host = emptyMatch();
  let guest = emptyMatch();
  for (const [i, index] of [0, 30, 1, 88, 2, 77, 3, 71, 4].entries()) {
    if (i % 2 === 0) {
      host = place(host, index);
      guest = receive(guest, 1, packet(host));
    } else {
      guest = place(guest, index);
      host = receive(host, 2, packet(guest));
    }
    assert.deepEqual(host, guest);
  }
  assert.equal(finished(host), true);
  assert.deepEqual(receive(host, 2, { type: "reset" }), emptyMatch());
});

test("peer updates cannot replace a stone, invent a result or reset an active match", () => {
  const game = play([112]);
  const move = packet(place(game, 113));
  assert.equal(receive(game, 1, move), game);
  assert.equal(receive(game, 2, { type: "reset" }), game);
  assert.equal(receive(game, 2, { type: "move", board: [null] }), game);
  assert.equal(receive(game, 2, packet(game)), game);
  assert.deepEqual(receive(game, 2, { ...move, winner: 2, nextPlayer: 2 }), place(game, 113));
  move.board[0][0] = 2;
  assert.equal(receive(game, 2, move), game);
  move.board[0][0] = 0;
  move.board[7][7] = 0;
  assert.equal(receive(game, 2, move), game);
});
