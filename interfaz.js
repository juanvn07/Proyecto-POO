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

  drawAttackRange();
  drawTeamMarkers();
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

  const playerColor = winner === 1 ? '#245c9b' : '#247443';
  const panelColor = winner === 1 ? '#e6f0ff' : '#e5f4e9';

  fill(gameOver ? panelColor : (currentPlayer === 1 ? '#e6f0ff' : '#e5f4e9'));
  rect(x, y, w, 43, 8);

  fill(gameOver ? playerColor : (currentPlayer === 1 ? '#245c9b' : '#247443'));
  textSize(13);
  textStyle(BOLD);
  text(
    gameOver
      ? '¡GANA EL JUGADOR ' + winner + '!'
      : 'TURNO DEL JUGADOR ' + currentPlayer,
    x + 10,
    y + 7
  );

  textStyle(NORMAL);
  textSize(9);

  fill('#3778b9');
  circle(x + 13, y + 31, 7);
  fill('#555555');
  text('J1', x + 20, y + 26);

  fill('#328456');
  circle(x + 53, y + 31, 7);
  fill('#555555');
  text('J2', x + 60, y + 26);

  fill('#e0aa36');
  rect(x + 96, y + 27, 9, 9, 2);
  fill('#555555');
  text('Rango de ataque', x + 110, y + 26);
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

function drawAttackRange() {
  if (!selected || gameOver) return;

  push();

  for (let row = 0; row < N; row++) {
    for (let col = 0; col < N; col++) {
      if (!selected.canAttackPosition(row, col)) continue;

      const target = board.read(row, col);

      if (target instanceof Obstacle) continue;
      if (target instanceof Entity && target.player === selected.player) continue;

      const x = col * CELL + 4;
      const y = row * CELL + 4;

      noStroke();
      fill(224, 170, 54, 45);
      rect(x, y, CELL - 8, CELL - 8, 6);

      noFill();
      stroke('#d9a12f');
      strokeWeight(2);
      rect(x, y, CELL - 8, CELL - 8, 6);
    }
  }

  pop();
}

function drawTeamMarkers() {
  push();

  for (let row = 0; row < N; row++) {
    for (let col = 0; col < N; col++) {
      const character = board.read(row, col);

      if (!(character instanceof Entity)) continue;

      const color = character.player === 1 ? '#3778b9' : '#328456';
      const x = col * CELL + CELL - 8;
      const y = row * CELL + CELL - 8;

      stroke('#ffffff');
      strokeWeight(1.5);
      fill(color);
      circle(x, y, 10);
    }
  }

  pop();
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
