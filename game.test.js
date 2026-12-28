const test = require('node:test');
const assert = require('node:assert/strict');
const { move, addRandomTile, newBoard, canMove, hasWon, emptyBoard, isValidBoard } = require('./game.js');

const row = (...values) => [values, [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];

test('merges equal tiles and adds them to the score', () => {
  const result = move(row(2, 0, 2, 4), 'left');
  assert.deepEqual(result.board, row(4, 4, 0, 0));
  assert.equal(result.gained, 4);
  assert.equal(result.moved, true);
});

test('a tile merges only once per move', () => {
  assert.deepEqual(move(row(2, 2, 2, 2), 'left').board, row(4, 4, 0, 0));
  assert.deepEqual(move(row(2, 2, 4, 0), 'left').board, row(4, 4, 0, 0));
});

test('three in a row merges the pair nearest the wall', () => {
  assert.deepEqual(move(row(2, 2, 2, 0), 'left').board, row(4, 2, 0, 0));
  assert.deepEqual(move(row(2, 2, 2, 0), 'right').board, row(0, 0, 2, 4));
});

test('moves up and down', () => {
  const board = [[2, 0, 0, 0], [2, 0, 0, 0], [2, 0, 0, 0], [0, 0, 0, 8]];
  assert.deepEqual(move(board, 'up').board,
    [[4, 0, 0, 8], [2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
  assert.deepEqual(move(board, 'down').board,
    [[0, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0], [4, 0, 0, 8]]);
});

test('reports when nothing moved, and leaves the input board alone', () => {
  const board = row(2, 4, 0, 0);
  assert.equal(move(board, 'left').moved, false);
  move(board, 'right');
  assert.deepEqual(board, row(2, 4, 0, 0));
});

const STUCK = [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]];

test('a full board is not over while a merge is possible', () => {
  const board = STUCK.map((r) => [...r]);
  board[0][0] = 4; // matches the tiles to its right and below
  assert.equal(canMove(board), true);
});

test('a full board with no merges is over', () => {
  assert.equal(canMove(STUCK), false);
});

test('detects a win', () => {
  assert.equal(hasWon(row(1024, 0, 0, 0)), false);
  assert.equal(hasWon(row(2048, 0, 0, 0)), true);
});

test('a new board has two tiles', () => {
  assert.equal(newBoard().flat().filter(Boolean).length, 2);
});

test('new tiles are 4 below the 10% mark and 2 otherwise', () => {
  const spawn = (roll) => {
    const rolls = [0, roll]; // first picks the cell, second picks the value
    return addRandomTile(emptyBoard(), () => rolls.shift())[0][0];
  };
  assert.equal(spawn(0.09), 4);
  assert.equal(spawn(0.1), 2);
});

test('adding a tile to a full board changes nothing', () => {
  assert.deepEqual(addRandomTile(STUCK), STUCK);
});

test('reports where each tile slid', () => {
  assert.deepEqual(move(row(2, 0, 2, 4), 'right').slides, [
    { value: 4, from: [0, 3], to: [0, 3] },
    { value: 2, from: [0, 2], to: [0, 2] },
    { value: 2, from: [0, 0], to: [0, 2] },
  ]);
});

test('accepts real boards and rejects damaged saves', () => {
  assert.equal(isValidBoard(STUCK), true);
  assert.equal(isValidBoard(newBoard()), true);
  for (const bad of [undefined, 'x', [], [[2]], emptyBoard(), row(3, 0, 0, 0), row('2', null, 0, 0)]) {
    assert.equal(isValidBoard(bad), false);
  }
});
