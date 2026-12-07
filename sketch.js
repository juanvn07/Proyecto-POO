'use strict';

Quadrille.cellLength = 52;

const CELL = Quadrille.cellLength;
const N = 8;
const GLIDE = 12;

const BOARD_SIZE = N * CELL;
const PANEL_W = 300;
const PANEL_GAP = 24;

let board;
let selected = null;
let currentPlayer = 1;
let events = [];
let gameOver = false;
let winner = null;

const TOTAL_PLAYERS = 2;
const START_COLS = [1, 2, 3, 4, 5, 6];

function setup() {
  createCanvas(BOARD_SIZE + PANEL_GAP + PANEL_W, BOARD_SIZE);
  textFont('sans-serif');
  reset();
}

function addEvent(message) {
  events.push(message);

  if (events.length > 20) {
    events.shift();
  }
}

function nextTurn() {
  currentPlayer++;

  if (currentPlayer > TOTAL_PLAYERS) {
    currentPlayer = 1;
  }

  addEvent('Turno del jugador ' + currentPlayer);
}

function checkVictory() {
  let player1Count = 0;
  let player2Count = 0;

  for (let row = 0; row < N; row++) {
    for (let col = 0; col < N; col++) {
      const character = board.read(row, col);

      if (character instanceof Entity) {
        if (character.player === 1) player1Count++;
        if (character.player === 2) player2Count++;
      }
    }
  }

  if (player1Count === 0 || player2Count === 0) {
    winner = player1Count > 0 ? 1 : 2;
    gameOver = true;
    selected = null;
    addEvent('¡Jugador ' + winner + ' gana la partida!');
    return true;
  }

  return false;
}

function mousePressed() {
  if (gameOver) return;

  const boardX = mouseX;
  const boardY = mouseY;

  if (
    boardX < 0 ||
    boardX >= BOARD_SIZE ||
    boardY < 0 ||
    boardY >= BOARD_SIZE
  ) {
    return;
  }

  const col = Math.floor(boardX / CELL);
  const row = Math.floor(boardY / CELL);

  if (!board.isValid(row, col)) return;

  const cell = board.read(row, col) ?? null;

  if (!selected) {
    if (cell instanceof Entity && cell.player === currentPlayer) {
      selected = cell;
      addEvent(cell.emoji + ' seleccionado');
    }

    return;
  }

  if (selected === cell) {
    selected = null;
    addEvent('Selección cancelada');
    return;
  }

  if (cell instanceof Entity && cell.player === currentPlayer) {
    selected = cell;
    addEvent(cell.emoji + ' seleccionado');
    return;
  }

  if (cell instanceof Entity && cell.player !== currentPlayer) {
    const attacker = selected;
    const target = cell;

    if (attacker.attack(row, col)) {
      const defeated = target.vida <= 0;

      if (defeated) {
        addEvent(
          attacker.emoji + ' eliminó a ' + target.emoji
        );
      } else {
        addEvent(
          attacker.emoji + ' causó ' +
          attacker.danio + ' de daño'
        );

        addEvent(
          target.emoji + ' tiene ' +
          target.vida + ' HP restantes'
        );
      }

      selected = null;

      if (!checkVictory()) {
        nextTurn();
      }
    } else {
      addEvent('Ataque fuera de alcance o bloqueado');
    }

    return;
  }

  if (cell === null) {
    const mover = selected;

    if (mover.move(row, col)) {
      addEvent(
        mover.emoji + ' se desplazó a (' +
        (row + 1) + ', ' + (col + 1) + ')'
      );

      selected = null;
      nextTurn();
    } else {
      addEvent('Movimiento no permitido');
    }

    return;
  }

  if (cell instanceof Obstacle) {
    addEvent('Obstáculo: paso bloqueado');
  }
}

function keyPressed() {
  if (key === 'r' || key === 'R') {
    reset();
  }
}

function reset() {
  board = createQuadrille(N, N);

  for (let i = 0; i < PERSONAJES.length; i++) {
    const emoji1 = PERSONAJES[i];
    const emoji2 = PERSONAJES[PERSONAJES.length - 1 - i];

    const Clase1 = CLASES_PERSONAJES[emoji1];
    const Clase2 = CLASES_PERSONAJES[emoji2];

    const character1 = new Clase1(
      board, emoji1, 0, START_COLS[i], 1
    );

    const character2 = new Clase2(
      board, emoji2, N - 1, START_COLS[i], 2
    );

    board.fill(character1.row, character1.col, character1);
    board.fill(character2.row, character2.col, character2);
  }

  for (const dato of OBSTACULOS) {
    const obstacle = new Obstacle(
      dato.emoji,
      dato.row,
      dato.col
    );

    board.fill(dato.row, dato.col, obstacle);
  }

  selected = null;
  currentPlayer = 1;
  events = [];
  gameOver = false;
  winner = null;

  addEvent('Nueva partida iniciada');
  addEvent('Comienza el jugador 1');
}
