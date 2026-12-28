// Page code: draws the board and handles input. The rules are in game.js.

const KEYS = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};
const MIN_SWIPE = 30; // pixels

const boardEl = document.getElementById('board');
const scoreEl = document.getElementById('value');
const helpEl = document.getElementById('description');
const overlayEl = document.getElementById('overlay');
const overlayTextEl = document.getElementById('overlay-text');
const keepGoingEl = document.getElementById('keep-going');
const newGameEl = document.getElementById('new-game');

let board;
let score;
let keepGoing; // true once the player chooses to continue after 2048

function startGame() {
  board = newBoard();
  score = 0;
  keepGoing = false;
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

  board = addRandomTile(result.board);
  score += result.gained;
  render();
}

function render() {
  boardEl.replaceChildren(
    ...board.flat().map((value) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (value !== 0) {
        cell.textContent = value;
        cell.classList.add('tile', `tile-${value}`);
        if (value > 1000) cell.classList.add('small');
        else if (value > 100) cell.classList.add('medium');
      }
      return cell;
    })
  );
  scoreEl.textContent = score;
  renderOverlay();
}

function renderOverlay() {
  const status = getStatus();
  overlayEl.hidden = status === 'playing';
  if (status === 'playing') return;

  const won = status === 'won';
  overlayTextEl.textContent = won ? 'You win!' : 'Game over! Try again!';
  keepGoingEl.hidden = !won;
  (won ? keepGoingEl : newGameEl).focus();
}

/* Keyboard */
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') helpEl.classList.remove('show');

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
newGameEl.addEventListener('click', startGame);
keepGoingEl.addEventListener('click', () => {
  keepGoing = true;
  render();
});

startGame();
