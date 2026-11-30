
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

const TOTAL_PLAYERS = 2;
const START_COLS = [1, 2, 3, 4, 5, 6];

function setup() {
  createCanvas(BOARD_SIZE + PANEL_GAP + PANEL_W, BOARD_SIZE);
  textFont('sans-serif');
  reset();
}



function draw() {
  background('#faf7f0');

  drawQuadrille(board, {
    cellLength: CELL,
    x: 0,
    y: 0,
    origin: CORNER,
    options: {
      origin: CENTER
    },
    outline: '#e8e2d5',
    outlineWeight: 1
  });

  drawPanel();
}


function drawPanel() {
  const x = BOARD_SIZE + PANEL_GAP;
  const y = 14;
  const w = PANEL_W - 14;

  noStroke();
  fill('#ffffff');
  rect(x, y, w, BOARD_SIZE - 28, 12);

  textAlign(LEFT, TOP);
  fill('#292d32');
  textSize(17);
  textStyle(BOLD);
  text('INFORMACIÓN DE PARTIDA', x + 14, y + 16);

  textStyle(NORMAL);

  drawTurn(x + 14, 64, w - 28);
  drawSelected(x + 14, 111, w - 28);
  drawTeams(x + 14, 195, w - 28);
  drawEvents(x + 14, 340, w - 28);
}

function drawTurn(x, y, w) {
  noStroke();

  fill(currentPlayer === 1 ? '#e6f0ff' : '#e5f4e9');
  rect(x, y, w, 36, 8);

  fill(currentPlayer === 1 ? '#245c9b' : '#247443');
  textSize(13);
  textStyle(BOLD);
  text('TURNO DEL JUGADOR ' + currentPlayer, x + 10, y + 11);

  textStyle(NORMAL);
}

function drawSelected(x, y, w) {
  fill('#292d32');
  textSize(13);
  textStyle(BOLD);
  text('PERSONAJE SELECCIONADO', x, y);

  textStyle(NORMAL);

  if (!selected) {
    fill('#858585');
    textSize(11);
    text('Ningún personaje seleccionado', x, y + 23);
    return;
  }

  const cardY = y + 21;

  noStroke();
  fill('#f3f0e9');
  rect(x, cardY, w, 55, 8);

  textSize(23);
  text(selected.emoji, x + 9, cardY + 13);

  fill('#292d32');
  textSize(11);
  textStyle(BOLD);
  text('Jugador ' + selected.player, x + 45, cardY + 6);

  textStyle(NORMAL);
  fill('#555555');
  text('Daño: ' + selected.danio, x + 45, cardY + 21);
  text('Vida: ' + selected.vida + '/' + selected.vidaMaxima, x + 45, cardY + 36);

  const barX = x + 45;
  const barY = cardY + 48;
  const barW = w - 57;
  const ratio = constrain(selected.vida / selected.vidaMaxima, 0, 1);

  fill('#dedede');
  rect(barX, barY, barW, 4, 3);

  fill(selected.vida <= 2 ? '#dc5555' : '#45a477');
  rect(barX, barY, barW * ratio, 4, 3);
}

function drawTeams(x, y, w) {
  fill('#292d32');
  textSize(13);
  textStyle(BOLD);
  text('ESTADO DE LOS EQUIPOS', x, y);

  textStyle(NORMAL);

  const gap = 10;
  const colW = (w - gap) / 2;

  drawTeamColumn(x, y + 23, colW, 1);
  drawTeamColumn(x + colW + gap, y + 23, colW, 2);
}

function drawTeamColumn(x, y, w, player) {
  fill(player === 1 ? '#3778b9' : '#328456');
  textSize(11);
  textStyle(BOLD);
  text('JUGADOR ' + player, x, y);

  textStyle(NORMAL);

  const characters = [];

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const obj = board.read(r, c);

      if (obj instanceof Entity && obj.player === player) {
        characters.push(obj);
      }
    }
  }

  if (characters.length === 0) {
    fill('#999999');
    textSize(9);
    text('Sin personajes', x, y + 22);
    return;
  }

  const rowH = 16;
  const startY = y + 19;

  for (let i = 0; i < characters.length; i++) {
    const character = characters[i];
    const rowY = startY + i * rowH;

    fill('#333333');
    textSize(12);
    text(character.emoji, x, rowY);

    fill('#777777');
    textSize(9);
    text(
      character.vida + '/' + character.vidaMaxima,
      x + 19,
      rowY + 1
    );

    const barX = x + 49;
    const barY = rowY + 10;
    const barW = w - 52;
    const ratio = constrain(
      character.vida / character.vidaMaxima,
      0,
      1
    );

    noStroke();
    fill('#e5e5e5');
    rect(barX, barY, barW, 3, 2);

    fill(character.vida <= 2 ? '#dc5555' : '#45a477');
    rect(barX, barY, barW * ratio, 3, 2);
  }
}

function drawEvents(x, y, w) {
  fill('#292d32');
  textSize(13);
  textStyle(BOLD);
  text('ACONTECIMIENTOS', x, y);

  textStyle(NORMAL);
  textSize(9);

  const visibleEvents = events.slice(-2).reverse();

  if (visibleEvents.length === 0) {
    fill('#999999');
    text('Esperando acciones...', x, y + 21);
  } else {
    for (let i = 0; i < visibleEvents.length; i++) {
      fill('#777777');
      text(
        fitEvent(visibleEvents[i], w),
        x,
        y + 20 + i * 16
      );
    }
  }

  fill('#999999');
  textSize(9);
  text('R: reiniciar partida', x, y + 52);
}

function fitEvent(message, maxWidth) {
  let result = message;

  while (textWidth(result) > maxWidth && result.length > 1) {
    result = result.slice(0, -1);
  }

  if (result !== message) {
    result = result.slice(0, -1) + '…';
  }

  return result;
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

function mousePressed() {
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
      nextTurn();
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

  addEvent('Nueva partida iniciada');
  addEvent('Comienza el jugador 1');
}
