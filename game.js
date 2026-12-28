// 2048 rules. Nothing here touches the page, so it can be tested in Node.
// A board is a 4x4 array of rows; 0 means an empty cell.

const SIZE = 4;
const WIN_VALUE = 2048;
const FOUR_CHANCE = 0.1;

function emptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

// Slides one line towards index 0. Each tile can merge only once per move.
// targets[i] is the index where the tile at index i ends up.
function slideLine(line) {
  const result = [];
  const targets = [];
  let gained = 0;
  let canMerge = false; // can the last tile in result still merge?

  line.forEach((value, i) => {
    if (value === 0) return;
    const last = result.length - 1;

    if (canMerge && result[last] === value) {
      result[last] = value * 2;
      gained += value * 2;
      canMerge = false;
    } else {
      result.push(value);
      canMerge = true;
    }
    targets[i] = result.length - 1;
  });

  while (result.length < line.length) result.push(0);
  return { line: result, gained, targets };
}

// The [row, column] of each cell in a line, starting at the wall tiles slide to.
function lineCells(direction, line) {
  return Array.from({ length: SIZE }, (_, i) => {
    const far = SIZE - 1 - i;
    if (direction === 'left') return [line, i];
    if (direction === 'right') return [line, far];
    if (direction === 'up') return [i, line];
    return [far, line]; // down
  });
}

// slides lists every tile's journey, so the page can animate it.
function move(board, direction) {
  const next = emptyBoard();
  const slides = [];
  let gained = 0;

  for (let i = 0; i < SIZE; i++) {
    const cells = lineCells(direction, i);
    const slid = slideLine(cells.map(([r, c]) => board[r][c]));
    gained += slid.gained;

    cells.forEach(([r, c], index) => {
      next[r][c] = slid.line[index];
      if (board[r][c] !== 0) {
        slides.push({
          value: board[r][c],
          from: [r, c],
          to: cells[slid.targets[index]],
        });
      }
    });
  }

  const moved = slides.some(
    ({ from, to }) => from[0] !== to[0] || from[1] !== to[1]
  );
  return { board: next, gained, moved, slides };
}

// Returns a new board with a 2 (or sometimes a 4) in a random empty cell.
function addRandomTile(board, random = Math.random) {
  const empty = [];
  board.forEach((row, r) =>
    row.forEach((value, c) => {
      if (value === 0) empty.push([r, c]);
    })
  );
  if (empty.length === 0) return board;

  const [r, c] = empty[Math.floor(random() * empty.length)];
  const next = board.map((row) => [...row]);
  next[r][c] = random() < FOUR_CHANCE ? 4 : 2;
  return next;
}

function newBoard(random = Math.random) {
  return addRandomTile(addRandomTile(emptyBoard(), random), random);
}

function canMove(board) {
  return ['up', 'down', 'left', 'right'].some(
    (direction) => move(board, direction).moved
  );
}

function hasWon(board) {
  return board.some((row) => row.some((value) => value >= WIN_VALUE));
}

// Guards against loading a damaged save.
function isValidBoard(board) {
  return (
    Array.isArray(board) &&
    board.length === SIZE &&
    board.every(
      (row) =>
        Array.isArray(row) &&
        row.length === SIZE &&
        row.every(
          (value) =>
            value === 0 || (value >= 2 && Number.isInteger(Math.log2(value)))
        )
    ) &&
    board.flat().some((value) => value !== 0)
  );
}

// Node (tests) uses module.exports; the browser uses the functions directly.
if (typeof module !== 'undefined') {
  module.exports = {
    move,
    addRandomTile,
    newBoard,
    canMove,
    hasWon,
    emptyBoard,
    isValidBoard,
  };
}
