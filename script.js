// Page code: draws the board and handles input. The rules are in game.js.

const KEYS = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};
const MIN_SWIPE = 30; // pixels
const SAVE_KEY = 'game-2048';
const MAX_UNDO = 20;

const boardEl = document.getElementById('board');
const scoreEl = document.getElementById('value');
const bestEl = document.getElementById('best');
const helpEl = document.getElementById('description');
const overlayEl = document.getElementById('overlay');
const overlayTextEl = document.getElementById('overlay-text');
const keepGoingEl = document.getElementById('keep-going');
const newGameEl = document.getElementById('new-game');
const undoEl = document.getElementById('undo');
const overlayUndoEl = document.getElementById('overlay-undo');

let board;
let score;
let best = 0;
let keepGoing; // true once the player chooses to continue after 2048
let history = []; // earlier { board, score, keepGoing } states, newest last

/* Saving. Storage can be blocked or full; the game still works without it. */
function save() {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({ board, score, best, keepGoing, history })
    );
  } catch {}
}

function loadGame() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  } catch {}

  if (Number.isInteger(saved?.best)) best = saved.best;
  if (!isValidBoard(saved?.board) || !Number.isInteger(saved.score)) {
    startGame();
    return;
  }
  board = saved.board;
  score = saved.score;
  keepGoing = saved.keepGoing === true;
  history = (Array.isArray(saved.history) ? saved.history : []).filter(
    (state) => isValidBoard(state?.board) && Number.isInteger(state.score)
  );
  render();
}

function startGame() {
  board = newBoard();
  score = 0;
  keepGoing = false;
  history = [];
  render();
}

function getStatus() {
  if (hasWon(board) && !keepGoing) return 'won';
  if (!canMove(board)) return 'lost';
  return 'playing';
}

function play(direction) {
  if (getStatus() !== 'playing') return;

  const result = move(board, direction);
  if (!result.moved) return;

  history.push({ board, score, keepGoing });
  if (history.length > MAX_UNDO) history.shift();
  board = addRandomTile(result.board);
  score += result.gained;
  render(result);
}

function undo() {
  if (history.length === 0) return;
  ({ board, score, keepGoing } = history.pop());
  render();
}

function createTile(value, row, col) {
  const tile = document.createElement('div');
  tile.className = `tile tile-${value}`;
  if (value > 1000) tile.classList.add('small');
  else if (value > 100) tile.classList.add('medium');
  tile.textContent = value;
  tile.style.gridArea = `${row + 1} / ${col + 1}`;
  return tile;
}

// Starts a tile at its old cell; the CSS animation slides it into place.
function slideFrom(tile, from, to) {
  tile.classList.add('slide');
  tile.style.setProperty('--dx', from[1] - to[1]);
  tile.style.setProperty('--dy', from[0] - to[0]);
}

// Pass the result of move() to animate it; without it the board just appears.
function render(moveResult) {
  const elements = [];

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.style.gridArea = `${r + 1} / ${c + 1}`;
      elements.push(cell);
      if (board[r][c] === 0) continue;

      const tile = createTile(board[r][c], r, c);
      const arrivals = (moveResult?.slides ?? []).filter(
        ({ to }) => to[0] === r && to[1] === c
      );

      if (arrivals.length === 1) {
        slideFrom(tile, arrivals[0].from, [r, c]);
      } else if (arrivals.length === 2) {
        // Slide the two old tiles in, then pop the merged one on top.
        for (const { value, from } of arrivals) {
          const ghost = createTile(value, r, c);
          ghost.classList.add('ghost');
          slideFrom(ghost, from, [r, c]);
          elements.push(ghost);
        }
        tile.classList.add('merged');
      } else if (moveResult) {
        tile.classList.add('new');
      }
      elements.push(tile);
    }
  }

  boardEl.replaceChildren(...elements);
  best = Math.max(best, score);
  scoreEl.textContent = score;
  bestEl.textContent = best;
  undoEl.disabled = history.length === 0;
  renderOverlay();
  save();
}

function renderOverlay() {
  const status = getStatus();
  overlayEl.hidden = status === 'playing';
  if (status === 'playing') return;

  const won = status === 'won';
  overlayTextEl.textContent = won ? 'You win!' : 'Game over! Try again!';
  keepGoingEl.hidden = !won;
  overlayUndoEl.hidden = won || history.length === 0;
  (won ? keepGoingEl : newGameEl).focus();
}

/* Keyboard */
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') helpEl.classList.remove('show');

  if ((event.ctrlKey || event.metaKey) && event.key === 'z') {
    event.preventDefault();
    undo();
    return;
  }

  const direction = KEYS[event.key];
  if (!direction || event.ctrlKey || event.altKey || event.metaKey) return;
  event.preventDefault();
  play(direction);
});

/* Swipe (touch) or drag (mouse) */
let swipeStart = null;

boardEl.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary) return;
  swipeStart = { x: event.clientX, y: event.clientY };
  boardEl.setPointerCapture(event.pointerId);
});

boardEl.addEventListener('pointerup', (event) => {
  if (!event.isPrimary || !swipeStart) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;

  if (Math.max(Math.abs(dx), Math.abs(dy)) < MIN_SWIPE) return;
  if (Math.abs(dx) > Math.abs(dy)) play(dx > 0 ? 'right' : 'left');
  else play(dy > 0 ? 'down' : 'up');
});

boardEl.addEventListener('pointercancel', () => {
  swipeStart = null;
});

/* Buttons */
document.getElementById('help').addEventListener('click', () => {
  helpEl.classList.toggle('show');
});
document.getElementById('restart').addEventListener('click', startGame);
undoEl.addEventListener('click', undo);
overlayUndoEl.addEventListener('click', undo);
newGameEl.addEventListener('click', startGame);
keepGoingEl.addEventListener('click', () => {
  keepGoing = true;
  render();
});

loadGame();
