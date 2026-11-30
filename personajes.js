
'use strict';

const PERSONAJES = ['🧝', '👺', '🐉', '🦊', '🐢', '🦉'];

const OBSTACULOS = [
  { row: 2, col: 2, emoji: '🪨' },
  { row: 2, col: 5, emoji: '🌳' },
  { row: 3, col: 0, emoji: '🧱' },
  { row: 3, col: 7, emoji: '🧱' },
  { row: 4, col: 0, emoji: '🧱' },
  { row: 4, col: 7, emoji: '🧱' },
  { row: 5, col: 2, emoji: '🌳' },
  { row: 5, col: 5, emoji: '🪨' }
];

function caminoLibre(board, fromRow, fromCol, toRow, toCol) {
  const stepRow = Math.sign(toRow - fromRow);
  const stepCol = Math.sign(toCol - fromCol);

  let row = fromRow + stepRow;
  let col = fromCol + stepCol;

  while (row !== toRow || col !== toCol) {
    if (board.read(row, col) != null) return false;
    row += stepRow;
    col += stepCol;
  }

  return true;
}

class Obstacle {
  constructor(emoji, row, col) {
    this.emoji = emoji;
    this.row = row;
    this.col = col;
  }

  display() {
    textAlign(CENTER, CENTER);
    textSize(CELL * 0.72);
    text(this.emoji, 0, 0);
  }
}

class Entity {
  constructor(board, emoji, row, col, player, vida, danio) {
    this.board = board;
    this.emoji = emoji;
    this.player = player;
    this.vidaMaxima = vida;
    this.vida = vida;
    this.danio = danio;

    this.row = this._fromRow = row;
    this.col = this._fromCol = col;

    this._moved = frameCount - GLIDE;
    this._phase = (row * 8 + col) * 0.3 + player * 1.2;
    this._hitFrame = -1000;
  }

  display() {
    const [x, y] = this._glide();
    const elapsed = frameCount - this._moved;

    const idle = elapsed >= GLIDE
      ? sin(frameCount * 0.08 + this._phase) * 1.5
      : 0;

    const pulse = elapsed >= GLIDE
      ? 1 + sin(frameCount * 0.08 + this._phase) * 0.025
      : 1;

    const hitElapsed = frameCount - this._hitFrame;

    const shaking = hitElapsed >= 0 && hitElapsed < 9
      ? sin(hitElapsed * 3) * (9 - hitElapsed) * 0.8
      : 0;

    if (selected === this) {
      noFill();
      stroke('#e07a5f');
      strokeWeight(3);
      circle(
        x + shaking,
        y + idle,
        CELL * (0.8 + 0.04 * sin(frameCount * 0.15))
      );
    }

    textAlign(CENTER, CENTER);
    textSize(CELL * this._textScale() * pulse);
    text(this.emoji, x + shaking, y + idle);
  }

  recibirDanio(cantidad) {
    this.vida = Math.max(0, this.vida - cantidad);
    this._hitFrame = frameCount;
    return this.vida <= 0;
  }

  canMoveTo(row, col) {
    return false;
  }

  move(row, col) {
    if (
      !this.board.isValid(row, col) ||
      !this.board.isEmpty(row, col) ||
      !this.canMoveTo(row, col)
    ) return false;

    this.board.fill(row, col, this);
    this.board.clear(this.row, this.col);
    this._place(row, col);

    return true;
  }

  canAttack(target) {
    return false;
  }

  attack(row, col) {
    if (!this.board.isValid(row, col)) return false;

    const target = this.board.read(row, col);

    if (!(target instanceof Entity)) return false;
    if (target.player === this.player) return false;
    if (!this.canAttack(target)) return false;

    const defeated = target.recibirDanio(this.danio);

    if (defeated) {
      this.board.clear(target.row, target.col);
    }

    return true;
  }

  _glide() {
    const t = constrain(
      (frameCount - this._moved) / GLIDE,
      0,
      1
    );

    const eased = t * t * (3 - 2 * t);
    const startX = (this._fromCol - this.col) * CELL;
    const startY = (this._fromRow - this.row) * CELL;
    const jump = sin(t * PI) * CELL * 0.10;

    return [
      lerp(startX, 0, eased),
      lerp(startY, 0, eased) - jump
    ];
  }

  _place(row, col) {
    this._fromRow = this.row;
    this._fromCol = this.col;
    this.row = row;
    this.col = col;
    this._moved = frameCount;
  }

  _textScale() {
    return Quadrille.textZoom * 0.65;
  }
}

class Elfo extends Entity {
  constructor(board, emoji, row, col, player) {
    super(board, emoji, row, col, player, 5, 2);
  }

  canMoveTo(row, col) {
    const dr = Math.abs(row - this.row);
    const dc = Math.abs(col - this.col);
    return dr <= 1 && dc <= 1 && dr + dc > 0;
  }

  canAttack(target) {
    const dr = Math.abs(this.row - target.row);
    const dc = Math.abs(this.col - target.col);
    return dr === 1 && dc === 1;
  }
}

class Duende extends Entity {
  constructor(board, emoji, row, col, player) {
    super(board, emoji, row, col, player, 6, 3);
  }

  canMoveTo(row, col) {
    const dr = Math.abs(row - this.row);
    const dc = Math.abs(col - this.col);

    return (dr === 1 && dc === 0) ||
           (dr === 0 && dc === 1);
  }

  canAttack(target) {
    const dr = Math.abs(this.row - target.row);
    const dc = Math.abs(this.col - target.col);

    return (dr === 1 && dc === 0) ||
           (dr === 0 && dc === 1);
  }
}

class Dragon extends Entity {
  constructor(board, emoji, row, col, player) {
    super(board, emoji, row, col, player, 9, 3);
  }

  canMoveTo(row, col) {
    const dr = Math.abs(row - this.row);
    const dc = Math.abs(col - this.col);

    const aligned = dr === 0 || dc === 0 || dr === dc;

    return aligned &&
      dr + dc > 0 &&
      Math.max(dr, dc) <= 2 &&
      caminoLibre(this.board, this.row, this.col, row, col);
  }

  canAttack(target) {
    const dr = Math.abs(this.row - target.row);
    const dc = Math.abs(this.col - target.col);

    return dr === dc &&
      dr >= 2 &&
      dr <= 3 &&
      caminoLibre(
        this.board,
        this.row,
        this.col,
        target.row,
        target.col
      );
  }
}

class Zorro extends Entity {
  constructor(board, emoji, row, col, player) {
    super(board, emoji, row, col, player, 4, 2);
  }

  canMoveTo(row, col) {
    const dr = Math.abs(row - this.row);
    const dc = Math.abs(col - this.col);

    return dr === dc &&
      dr >= 1 &&
      dr <= 2 &&
      caminoLibre(this.board, this.row, this.col, row, col);
  }

  canAttack(target) {
    const dr = Math.abs(this.row - target.row);
    const dc = Math.abs(this.col - target.col);

    const aligned = dr === 0 || dc === 0 || dr === dc;
    const distance = Math.max(dr, dc);

    return aligned &&
      distance >= 2 &&
      distance <= 4 &&
      caminoLibre(
        this.board,
        this.row,
        this.col,
        target.row,
        target.col
      );
  }
}

class Tortuga extends Entity {
  constructor(board, emoji, row, col, player) {
    super(board, emoji, row, col, player, 10, 2);
  }

  canMoveTo(row, col) {
    const dr = Math.abs(row - this.row);
    const dc = Math.abs(col - this.col);

    const valid = (dr >= 1 && dr <= 2 && dc === 0) ||
                  (dc >= 1 && dc <= 2 && dr === 0);

    return valid &&
      caminoLibre(this.board, this.row, this.col, row, col);
  }

  canAttack(target) {
    const dr = Math.abs(this.row - target.row);
    const dc = Math.abs(this.col - target.col);

    const valid = (dr === 2 && dc === 0) ||
                  (dr === 0 && dc === 2);

    return valid &&
      caminoLibre(
        this.board,
        this.row,
        this.col,
        target.row,
        target.col
      );
  }
}

class Buho extends Entity {
  constructor(board, emoji, row, col, player) {
    super(board, emoji, row, col, player, 5, 2);
  }

  canMoveTo(row, col) {
    const dr = Math.abs(row - this.row);
    const dc = Math.abs(col - this.col);

    return dr === dc &&
      dr >= 1 &&
      dr <= 3 &&
      caminoLibre(this.board, this.row, this.col, row, col);
  }

  canAttack(target) {
    const dr = Math.abs(this.row - target.row);
    const dc = Math.abs(this.col - target.col);

    const valid = (dr === 3 && dc === 0) ||
                  (dr === 0 && dc === 3);

    return valid &&
      caminoLibre(
        this.board,
        this.row,
        this.col,
        target.row,
        target.col
      );
  }
}

const CLASES_PERSONAJES = {
  '🧝': Elfo,
  '👺': Duende,
  '🐉': Dragon,
  '🦊': Zorro,
  '🐢': Tortuga,
  '🦉': Buho
};
