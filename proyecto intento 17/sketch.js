// GRID TACTICS — juego de estrategia por turnos hecho con p5.js
const GRID = 12;
let cellSize = 42;
let boardSize = GRID * cellSize;
let terrain = [];
let units = [];
let selectedId = null;
let mode = "select"; // select, move, attack, swap
const SWAP_RANGE = 3;
let turn = "player";
let round = 1;
let gameOver = false;
let nextId = 1;
let lastMessage = "Selecciona una unidad azul para comenzar.";

const COLORS = {
  bg: "#0d1722", tileA: "#172637", tileB: "#1a2b3d", grid: "#2a4055",
  obstacle: "#334457", obstacleTop: "#52677b", blue: "#55b9ff",
  red: "#ff687a", gold: "#f4c96b", green: "#62ddb0", text: "#eaf3ff"
};

function setup() {
  const holder = document.getElementById("canvas-holder");
  const size = Math.min(504, Math.floor((holder.clientWidth - 20) / GRID));
  cellSize = Math.max(24, size);
  boardSize = GRID * cellSize;
  const canvas = createCanvas(boardSize, boardSize);
  canvas.parent("canvas-holder");
  pixelDensity(1);
  textFont("system-ui");
  startGame();
  wireUI();
}

function windowResized() {
  const holder = document.getElementById("canvas-holder");
  if (!holder) return;
  const size = Math.min(504, Math.floor((holder.clientWidth - 20) / GRID));
  if (size >= 24 && size !== cellSize) {
    cellSize = size;
    boardSize = GRID * cellSize;
    resizeCanvas(boardSize, boardSize);
  }
}

function startGame() {
  terrain = Array.from({ length: GRID }, () => Array(GRID).fill("plain"));
  units = [];
  selectedId = null;
  mode = "select";
  turn = "player";
  round = 1;
  gameOver = false;
  nextId = 1;

  // Coberturas y obstáculos fijos: mantienen despejados los puntos de inicio.
  const rocks = [[3,2],[4,2],[7,3],[8,3],[2,5],[9,5],[5,6],[6,6],[3,8],[8,8],[5,9],[6,9]];
  rocks.forEach(([x,y]) => terrain[y][x] = "rock");
  const cover = [[1,3],[2,3],[9,2],[10,2],[4,7],[7,7],[1,9],[10,9],[5,4],[6,4]];
  cover.forEach(([x,y]) => { if (terrain[y][x] === "plain") terrain[y][x] = "cover"; });

  addUnit("player", "Vanguardia", "V", 1, 10, 100, 28, 3, 1);
  addUnit("player", "Explorador", "E", 3, 11, 75, 20, 4, 2);
  addUnit("player", "Artillero", "A", 1, 8, 80, 32, 2, 3);
  addUnit("enemy", "Asaltante", "S", 10, 1, 90, 23, 3, 1);
  addUnit("enemy", "Tirador", "T", 8, 0, 70, 20, 2, 3);
  addUnit("enemy", "Guardia", "G", 11, 3, 110, 26, 2, 1);
  setMessage("Tu turno. Selecciona una unidad azul.");
  renderUI();
}

function addUnit(team, name, glyph, x, y, hp, atk, move, range) {
  units.push({ id: nextId++, team, name, glyph, x, y, hp, maxHp: hp, atk, move, range, acted: false });
}

function wireUI() {
  document.getElementById("moveBtn").addEventListener("click", () => {
    const u = getSelected();
    if (u && turn === "player" && !u.acted && !gameOver) {
      mode = "move"; setMessage("Elige una casilla resaltada para mover la unidad."); renderUI();
    }
  });
  document.getElementById("attackBtn").addEventListener("click", () => {
    const u = getSelected();
    if (u && turn === "player" && !u.acted && !gameOver) {
      mode = "attack"; setMessage("Elige un enemigo dentro del alcance."); renderUI();
    }
  });
  document.getElementById("swapBtn").addEventListener("click", () => {
    const u = getSelected();
    if (u && u.name === "Explorador" && turn === "player" && !u.acted && !gameOver) {
      mode = "swap";
      setMessage("Swap táctico: elige cualquier unidad a 3 casillas o menos.");
      renderUI();
    }
  });
  document.getElementById("waitBtn").addEventListener("click", () => {
    const u = getSelected();
    if (u && turn === "player" && !u.acted && !gameOver) {
      u.acted = true; addLog(`${u.name} espera y termina su acción.`); setMessage(`${u.name} ya ha actuado.`);
      mode = "select"; renderUI(); checkEndConditions();
    }
  });
  document.getElementById("endTurnBtn").addEventListener("click", endPlayerTurn);
  document.getElementById("resetBtn").addEventListener("click", () => {
    document.getElementById("gameOverlay").hidden = true; startGame();
  });
  document.getElementById("playAgainBtn").addEventListener("click", () => {
    document.getElementById("gameOverlay").hidden = true; startGame();
  });
}

function draw() {
  background(COLORS.bg);
  drawBoard();
  const selected = getSelected();
  if (selected && turn === "player" && !selected.acted && !gameOver) {
    if (mode === "move") drawMoveHints(selected);
    if (mode === "attack") drawAttackHints(selected);
    if (mode === "swap") drawSwapHints(selected);
  }
  units.forEach(drawUnit);
}

function drawBoard() {
  noStroke();
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const px = x * cellSize, py = y * cellSize;
      fill((x + y) % 2 === 0 ? COLORS.tileA : COLORS.tileB);
      rect(px, py, cellSize, cellSize);
      const t = terrain[y][x];
      if (t === "rock") {
        fill("#253548"); rect(px + 4, py + 5, cellSize - 8, cellSize - 8, 5);
        fill(COLORS.obstacleTop);
        beginShape();
        vertex(px + cellSize*.24, py + cellSize*.3);
        vertex(px + cellSize*.42, py + cellSize*.15);
        vertex(px + cellSize*.76, py + cellSize*.31);
        vertex(px + cellSize*.82, py + cellSize*.68);
        vertex(px + cellSize*.5, py + cellSize*.83);
        vertex(px + cellSize*.2, py + cellSize*.68);
        endShape(CLOSE);
      } else if (t === "cover") {
        fill("#284c4b"); rect(px + cellSize*.2, py + cellSize*.22, cellSize*.6, cellSize*.56, 4);
        stroke("#3e756a"); strokeWeight(1.5);
        line(px + cellSize*.3, py + cellSize*.3, px + cellSize*.7, py + cellSize*.7);
        line(px + cellSize*.7, py + cellSize*.3, px + cellSize*.3, py + cellSize*.7);
        noStroke();
      }
    }
  }
  stroke(COLORS.grid); strokeWeight(1);
  for (let i = 0; i <= GRID; i++) {
    line(i * cellSize, 0, i * cellSize, boardSize);
    line(0, i * cellSize, boardSize, i * cellSize);
  }
  noStroke();
  fill("#71859c"); textAlign(CENTER, CENTER); textSize(Math.max(8, cellSize * .22));
  for (let x = 0; x < GRID; x++) text(String.fromCharCode(65 + x), x * cellSize + cellSize/2, cellSize*.12);
  for (let y = 0; y < GRID; y++) text(y + 1, cellSize*.12, y * cellSize + cellSize/2);
}

function drawMoveHints(u) {
  const reachable = reachableTiles(u);
  reachable.forEach(({x,y}) => {
    noStroke(); fill(85,185,255,72);
    rect(x*cellSize+2, y*cellSize+2, cellSize-4, cellSize-4, 5);
    noFill(); stroke(85,185,255,180); strokeWeight(1.5);
    rect(x*cellSize+3, y*cellSize+3, cellSize-6, cellSize-6, 5);
  });
}
function drawAttackHints(u) {
  units.filter(v => v.team !== u.team && distance(u,v) <= u.range).forEach(v => {
    noFill(); stroke(255,104,122,220); strokeWeight(3);
    rect(v.x*cellSize+3, v.y*cellSize+3, cellSize-6, cellSize-6, 6);
  });
}
function drawSwapHints(u) {
  units.filter(v => v.id !== u.id && distance(u,v) <= SWAP_RANGE).forEach(v => {
    noFill(); stroke(198,162,255,230); strokeWeight(3);
    rect(v.x*cellSize+3, v.y*cellSize+3, cellSize-6, cellSize-6, 6);
    noStroke(); fill(198,162,255); textAlign(CENTER,CENTER);
    textSize(cellSize*.27); text("⇄", v.x*cellSize+cellSize/2, v.y*cellSize+cellSize*.78);
  });
}
function drawUnit(u) {
  const x = u.x * cellSize, y = u.y * cellSize;
  const cx = x + cellSize/2, cy = y + cellSize/2;
  const selected = u.id === selectedId;
  const c = u.team === "player" ? COLORS.blue : COLORS.red;
  if (selected) {
    noFill(); stroke(COLORS.gold); strokeWeight(3);
    rect(x+2, y+2, cellSize-4, cellSize-4, 6);
    noStroke();
  }
  // Base de unidad
  fill(0, 0, 0, 65); ellipse(cx+1, cy+cellSize*.18, cellSize*.63, cellSize*.25);
  fill(u.team === "player" ? "#153e5a" : "#4a2635");
  stroke(c); strokeWeight(2);
  rect(cx-cellSize*.31, cy-cellSize*.31, cellSize*.62, cellSize*.62, 7);
  noStroke();
  fill(c); textAlign(CENTER, CENTER); textStyle(BOLD);
  textSize(cellSize*.34); text(u.glyph, cx, cy-cellSize*.015);
  textStyle(NORMAL);
  // Barra de vida
  const bw = cellSize*.66, bh = Math.max(3, cellSize*.075), bx = cx-bw/2, by = y+cellSize*.82;
  fill("#0a1019"); rect(bx, by, bw, bh, 3);
  fill(u.hp/u.maxHp > .5 ? "#62ddb0" : u.hp/u.maxHp > .25 ? "#f4c96b" : "#ff687a");
  rect(bx, by, bw * Math.max(0,u.hp/u.maxHp), bh, 3);
  if (u.acted && u.team === "player") {
    fill("#a9b6c4"); circle(x+cellSize*.82, y+cellSize*.18, Math.max(4,cellSize*.12));
  }
}

function mousePressed() {
  if (gameOver || turn !== "player") return;
  const x = Math.floor(mouseX / cellSize), y = Math.floor(mouseY / cellSize);
  if (x < 0 || x >= GRID || y < 0 || y >= GRID) return;
  const clicked = unitAt(x,y);
  const selected = getSelected();

  if (mode === "move" && selected && !selected.acted) {
    if (reachableTiles(selected).some(t => t.x === x && t.y === y)) {
      selected.x = x; selected.y = y; selected.acted = true;
      addLog(`${selected.name} se mueve a ${coordName(x,y)}.`);
      setMessage(`${selected.name} se ha movido. La unidad ya actuó.`);
      mode = "select"; renderUI(); checkEndConditions(); return;
    }
    if (clicked && clicked.team === "player") { selectedId = clicked.id; mode = "select"; setMessage(`${clicked.name} seleccionada.`); renderUI(); return; }
    setMessage("Casilla no válida. Elige una casilla azul."); return;
  }
  if (mode === "attack" && selected && !selected.acted) {
    if (clicked && clicked.team === "enemy" && distance(selected, clicked) <= selected.range) {
      attack(selected, clicked); mode = "select"; renderUI(); checkEndConditions(); return;
    }
    setMessage("Objetivo fuera de alcance. Selecciona un enemigo resaltado."); return;
  }
  if (mode === "swap" && selected && !selected.acted) {
    if (clicked && clicked.id !== selected.id && distance(selected, clicked) <= SWAP_RANGE) {
      const oldX = selected.x, oldY = selected.y;
      selected.x = clicked.x; selected.y = clicked.y;
      clicked.x = oldX; clicked.y = oldY;
      selected.acted = true;
      addLog(`Swap táctico: Explorador intercambia posición con ${clicked.name}.`);
      setMessage(`¡Swap realizado! Explorador y ${clicked.name} intercambiaron posiciones.`);
      mode = "select"; renderUI(); checkEndConditions(); return;
    }
    setMessage("Objetivo fuera de alcance. Elige una unidad resaltada a 3 casillas o menos."); return;
  }
  if (clicked && clicked.team === "player") {
    selectedId = clicked.id; mode = "select";
    setMessage(clicked.acted ? `${clicked.name} ya actuó este turno.` : `${clicked.name} seleccionada. Elige una acción.`);
    renderUI();
  } else if (clicked && clicked.team === "enemy") {
    setMessage("Esa unidad es enemiga. Selecciona una unidad azul para dar órdenes.");
  } else {
    selectedId = null; mode = "select"; renderUI();
  }
}

function attack(attacker, target) {
  let damage = attacker.atk;
  if (terrain[target.y][target.x] === "cover") damage = Math.max(8, Math.round(damage * .75));
  target.hp -= damage;
  attacker.acted = true;
  addLog(`${attacker.name} inflige ${damage} de daño a ${target.name}.`);
  setMessage(`${attacker.name} ataca a ${target.name} por ${damage} de daño.`);
  if (target.hp <= 0) {
    addLog(`${target.name} ha sido eliminado.`);
    units = units.filter(u => u.id !== target.id);
    if (selectedId === target.id) selectedId = null;
  }
}

function endPlayerTurn() {
  if (turn !== "player" || gameOver) return;
  units.filter(u => u.team === "player").forEach(u => u.acted = true);
  turn = "enemy"; mode = "select"; selectedId = null;
  setMessage("Turno enemigo: las unidades rojas están actuando.");
  renderUI();
  setTimeout(() => {
    if (gameOver) return;
    enemyTurn();
    if (!gameOver) {
      round++;
      turn = "player";
      units.filter(u => u.team === "player").forEach(u => u.acted = false);
      setMessage("Tu turno. Selecciona una unidad azul.");
      addLog(`Comienza la ronda ${round}.`);
      renderUI();
    }
    checkEndConditions();
  }, 350);
}

function enemyTurn() {
  const enemies = units.filter(u => u.team === "enemy");
  for (const enemy of enemies) {
    if (gameOver || !units.some(u => u.id === enemy.id)) continue;
    const allies = units.filter(u => u.team === "player");
    if (!allies.length) break;
    let target = allies.slice().sort((a,b) => distance(enemy,a)-distance(enemy,b))[0];
    if (distance(enemy, target) <= enemy.range) {
      attackEnemy(enemy, target);
      continue;
    }
    // Buscar una casilla libre que acerque al enemigo a la unidad aliada más próxima.
    const tiles = reachableTiles(enemy);
    tiles.sort((a,b) => (Math.abs(a.x-target.x)+Math.abs(a.y-target.y)) - (Math.abs(b.x-target.x)+Math.abs(b.y-target.y)));
    if (tiles.length) {
      enemy.x = tiles[0].x; enemy.y = tiles[0].y;
      addLog(`${enemy.name} avanza a ${coordName(enemy.x,enemy.y)}.`);
    }
    const newTarget = units.filter(u => u.team === "player").sort((a,b) => distance(enemy,a)-distance(enemy,b))[0];
    if (newTarget && distance(enemy,newTarget) <= enemy.range) attackEnemy(enemy,newTarget);
  }
  checkEndConditions();
}

function attackEnemy(attacker, target) {
  let damage = attacker.atk;
  if (terrain[target.y][target.x] === "cover") damage = Math.max(7, Math.round(damage*.75));
  target.hp -= damage;
  addLog(`${attacker.name} golpea a ${target.name}: ${damage} de daño.`);
  if (target.hp <= 0) {
    addLog(`${target.name} ha caído.`);
    units = units.filter(u => u.id !== target.id);
    if (selectedId === target.id) selectedId = null;
  }
}

function reachableTiles(u) {
  const result = [];
  const occupied = new Set(units.filter(v => v.id !== u.id).map(v => `${v.x},${v.y}`));
  // Movimiento ortogonal: coste de una casilla por paso, sin atravesar obstáculos.
  const queue = [{x:u.x, y:u.y, d:0}], seen = new Set([`${u.x},${u.y}`]);
  while (queue.length) {
    const cur = queue.shift();
    if (cur.d > 0) result.push({x:cur.x,y:cur.y});
    if (cur.d >= u.move) continue;
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = cur.x+dx, ny = cur.y+dy, key = `${nx},${ny}`;
      if (nx<0 || ny<0 || nx>=GRID || ny>=GRID || seen.has(key) || occupied.has(key) || terrain[ny][nx] === "rock") continue;
      seen.add(key); queue.push({x:nx,y:ny,d:cur.d+1});
    }
  }
  return result;
}
function unitAt(x,y) { return units.find(u => u.x === x && u.y === y); }
function getSelected() { return units.find(u => u.id === selectedId); }
function distance(a,b) { return Math.abs(a.x-b.x) + Math.abs(a.y-b.y); }
function coordName(x,y) { return String.fromCharCode(65+x) + (y+1); }

function checkEndConditions() {
  if (gameOver) return;
  const allies = units.filter(u => u.team === "player").length;
  const enemies = units.filter(u => u.team === "enemy").length;
  if (!enemies) finishGame(true);
  else if (!allies) finishGame(false);
  renderUI();
}
function finishGame(won) {
  gameOver = true;
  document.getElementById("overlayTitle").textContent = won ? "VICTORIA" : "DERROTA";
  document.getElementById("overlayTitle").style.color = won ? COLORS.green : COLORS.red;
  document.getElementById("overlayText").textContent = won
    ? "Has eliminado a todas las unidades enemigas. El campo está asegurado."
    : "Todas tus unidades han sido eliminadas. Reorganiza tu estrategia e inténtalo de nuevo.";
  document.getElementById("gameOverlay").hidden = false;
  setMessage(won ? "Misión completada. ¡Victoria!" : "Misión fallida. Todas tus unidades han caído.");
  renderUI();
}

function renderUI() {
  const selected = getSelected();
  document.getElementById("turnLabel").textContent = turn === "player" ? "TU TURNO" : "TURNO ENEMIGO";
  document.getElementById("turnLabel").style.color = turn === "player" ? COLORS.green : COLORS.red;
  document.getElementById("roundLabel").textContent = `RONDA ${round}`;
  document.getElementById("allyCount").textContent = units.filter(u=>u.team==="player").length;
  document.getElementById("enemyCount").textContent = units.filter(u=>u.team==="enemy").length;
  document.getElementById("statusMessage").textContent = lastMessage;
  const valid = selected && turn === "player" && !selected.acted && !gameOver;
  document.getElementById("moveBtn").disabled = !valid;
  document.getElementById("attackBtn").disabled = !valid || !units.some(u => u.team==="enemy" && distance(selected,u)<=selected.range);
  document.getElementById("swapBtn").disabled = !valid || selected.name !== "Explorador" || !units.some(u => u.id !== selected.id && distance(selected,u) <= SWAP_RANGE);
  document.getElementById("waitBtn").disabled = !valid;
  document.getElementById("endTurnBtn").disabled = turn !== "player" || gameOver;
  document.getElementById("unitInfo").hidden = !!selected;
  document.getElementById("unitDetails").hidden = !selected;
  if (selected) {
    document.getElementById("unitName").textContent = selected.name;
    document.getElementById("unitType").textContent = selected.team === "player" ? "UNIDAD ALIADA" : "UNIDAD ENEMIGA";
    document.getElementById("unitGlyph").textContent = selected.glyph;
    document.getElementById("unitGlyph").style.color = selected.team === "player" ? COLORS.blue : COLORS.red;
    document.getElementById("unitGlyph").style.background = selected.team === "player" ? "#163550" : "#3b222e";
    document.getElementById("hpText").textContent = `${Math.max(0,selected.hp)} / ${selected.maxHp}`;
    document.getElementById("hpBar").style.width = `${Math.max(0,selected.hp)/selected.maxHp*100}%`;
    document.getElementById("hpBar").style.background = selected.hp/selected.maxHp > .5 ? "linear-gradient(90deg,#36b98d,#75e5b8)" : "#ff687a";
    document.getElementById("atkText").textContent = selected.atk;
    document.getElementById("moveText").textContent = `${selected.move} casillas`;
    document.getElementById("posText").textContent = coordName(selected.x,selected.y);
    document.getElementById("rangeText").textContent = `${selected.range} casilla${selected.range===1?"":"s"}`;
    if (selected.name === "Explorador") {
      document.getElementById("unitType").textContent = "EXPLORADOR · SWAP TÁCTICO";
    }
  }
}
function setMessage(msg) { lastMessage = msg; const el = document.getElementById("statusMessage"); if (el) el.textContent = msg; }
function addLog(message) {
  const log = document.getElementById("combatLog");
  const p = document.createElement("p");
  const b = document.createElement("b");
  b.textContent = turn === "enemy" ? "CPU" : "SYS";
  p.appendChild(b); p.appendChild(document.createTextNode(" " + message));
  log.prepend(p);
  while (log.children.length > 8) log.removeChild(log.lastChild);
}
