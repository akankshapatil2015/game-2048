// 2048 rules. Nothing here touches the page, so it can be tested in Node.
// A board is a 4x4 array of rows; 0 means an empty cell.

const SIZE = 4;
const WIN_VALUE = 2048;
const FOUR_CHANCE = 0.1;

function emptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

// Slides one line towards index 0. Each tile can merge only once per move.
function slideLine(line) {
  const tiles = line.filter((value) => value !== 0);
  const result = [];
  let gained = 0;

  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === tiles[i + 1]) {
      const merged = tiles[i] * 2;
      result.push(merged);
      gained += merged;
      i++; // the next tile was used in this merge
    } else {
      result.push(tiles[i]);
    }
  }

  while (result.length < line.length) result.push(0);
  return { line: result, gained };
}

function transpose(board) {
  return board[0].map((_, col) => board.map((row) => row[col]));
}

function reverseRows(board) {
  return board.map((row) => [...row].reverse());
}

// Every direction is a left slide on a turned board, which is then turned back.
function move(board, direction) {
  const vertical = direction === 'up' || direction === 'down';
  const reversed = direction === 'right' || direction === 'down';

  let next = vertical ? transpose(board) : board;
  if (reversed) next = reverseRows(next);

  let gained = 0;
  next = next.map((row) => {
    const slid = slideLine(row);
    gained += slid.gained;
    return slid.line;
  });

  if (reversed) next = reverseRows(next);
  if (vertical) next = transpose(next);

  const moved = next.some((row, r) =>
    row.some((value, c) => value !== board[r][c])
  );
  return { board: next, gained, moved };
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

// Node (tests) uses module.exports; the browser uses the functions directly.
if (typeof module !== 'undefined') {
  module.exports = { move, addRandomTile, newBoard, canMove, hasWon, emptyBoard };
}
