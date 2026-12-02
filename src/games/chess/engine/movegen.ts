import { makeMove } from './makeMove';
import {
  CASTLE,
  colorOf,
  fileOf,
  opposite,
  rowOf,
  typeOf,
  type Color,
  type Move,
  type Piece,
  type Position,
  type PromotionType,
  type Square,
} from './types';

// ---------- Precomputed geometry ----------
const ORTHOGONAL = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const DIAGONAL = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
const KNIGHT_JUMPS = [[1, -2], [2, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2]];
const SQUARES = Array.from({ length: 64 }, (_, sq) => sq);

/** Squares reached from `sq` by repeating the step, up to `limit` times, until the board edge. */
function walk(sq: Square, [dx, dy]: number[], limit = 7): Square[] {
  const out: Square[] = [];
  let x = fileOf(sq) + dx;
  let y = rowOf(sq) + dy;
  while (x >= 0 && x < 8 && y >= 0 && y < 8 && out.length < limit) {
    out.push(y * 8 + x);
    x += dx;
    y += dy;
  }
  return out;
}

const raysFor = (steps: number[][]) => SQUARES.map((sq) => steps.map((s) => walk(sq, s)).filter((r) => r.length));
const jumpsFor = (steps: number[][]) => SQUARES.map((sq) => steps.flatMap((s) => walk(sq, s, 1)));

const ROOK_RAYS = raysFor(ORTHOGONAL);
const BISHOP_RAYS = raysFor(DIAGONAL);
const QUEEN_RAYS = raysFor([...ORTHOGONAL, ...DIAGONAL]);
const KNIGHT_TARGETS = jumpsFor(KNIGHT_JUMPS);
const KING_TARGETS = jumpsFor([...ORTHOGONAL, ...DIAGONAL]);
/** Squares a pawn of each colour attacks from a given square. */
const PAWN_ATTACKS: Record<Color, Square[][]> = {
  w: jumpsFor([[-1, -1], [1, -1]]),
  b: jumpsFor([[-1, 1], [1, 1]]),
};

const PROMOTIONS: PromotionType[] = ['q', 'r', 'b', 'n'];

// ---------- Attacks ----------
export function isSquareAttacked(board: Position['board'], sq: Square, by: Color): boolean {
  const pawn: Piece = `${by}p`;
  const knight: Piece = `${by}n`;
  const king: Piece = `${by}k`;
  const queen: Piece = `${by}q`;

  // A pawn attacks `sq` from exactly the squares an opposing pawn on `sq` would attack.
  for (const s of PAWN_ATTACKS[opposite(by)][sq]) if (board[s] === pawn) return true;
  for (const s of KNIGHT_TARGETS[sq]) if (board[s] === knight) return true;
  for (const s of KING_TARGETS[sq]) if (board[s] === king) return true;

  const sliderHits = (rays: Square[][], slider: Piece) => {
    for (const ray of rays) {
      for (const s of ray) {
        const p = board[s];
        if (!p) continue;
        if (p === slider || p === queen) return true;
        break;
      }
    }
    return false;
  };
  return sliderHits(ROOK_RAYS[sq], `${by}r`) || sliderHits(BISHOP_RAYS[sq], `${by}b`);
}

export const findKing = (board: Position['board'], color: Color): Square => board.indexOf(`${color}k`);

/** Is `color`'s king attacked? Defaults to the side to move. */
export function inCheck(pos: Position, color: Color = pos.turn): boolean {
  return isSquareAttacked(pos.board, findKing(pos.board, color), opposite(color));
}

// ---------- Move generation ----------
function pawnMoves(pos: Position, from: Square, piece: Piece, out: Move[]) {
  const { board, epSquare, turn } = pos;
  const forward = turn === 'w' ? -8 : 8;
  const startRow = turn === 'w' ? 6 : 1;
  const lastRow = turn === 'w' ? 0 : 7;

  const add = (to: Square, captured?: Piece) => {
    if (rowOf(to) === lastRow) for (const promotion of PROMOTIONS) out.push({ from, to, piece, captured, promotion });
    else out.push({ from, to, piece, captured });
  };

  const one = from + forward;
  if (!board[one]) {
    add(one);
    const two = one + forward;
    if (rowOf(from) === startRow && !board[two]) out.push({ from, to: two, piece, special: 'doublePush' });
  }
  for (const to of PAWN_ATTACKS[turn][from]) {
    const target = board[to];
    if (target && colorOf(target) !== turn) add(to, target);
    else if (to === epSquare) out.push({ from, to, piece, captured: `${opposite(turn)}p`, special: 'enPassant' });
  }
}

function castlingMoves(pos: Position, from: Square, piece: Piece, out: Move[]) {
  const { board, castling, turn } = pos;
  const them = opposite(turn);
  const kingside = castling & CASTLE[`${turn}k`];
  const queenside = castling & CASTLE[`${turn}q`];
  if ((!kingside && !queenside) || isSquareAttacked(board, from, them)) return;

  // The king may not pass through an attacked square. Its destination is covered by the legality filter.
  if (kingside && !board[from + 1] && !board[from + 2] && !isSquareAttacked(board, from + 1, them)) {
    out.push({ from, to: from + 2, piece, special: 'castle' });
  }
  if (queenside && !board[from - 1] && !board[from - 2] && !board[from - 3] && !isSquareAttacked(board, from - 1, them)) {
    out.push({ from, to: from - 2, piece, special: 'castle' });
  }
}

/** Moves that obey piece movement but may leave the mover's own king in check. */
export function pseudoLegalMoves(pos: Position): Move[] {
  const { board, turn } = pos;
  const out: Move[] = [];

  for (let from = 0; from < 64; from++) {
    const piece = board[from];
    if (!piece || colorOf(piece) !== turn) continue;

    const jump = (targets: Square[]) => {
      for (const to of targets) {
        const target = board[to];
        if (!target) out.push({ from, to, piece });
        else if (colorOf(target) !== turn) out.push({ from, to, piece, captured: target });
      }
    };
    const slide = (rays: Square[][]) => {
      for (const ray of rays) {
        for (const to of ray) {
          const target = board[to];
          if (!target) {
            out.push({ from, to, piece });
            continue;
          }
          if (colorOf(target) !== turn) out.push({ from, to, piece, captured: target });
          break;
        }
      }
    };

    switch (typeOf(piece)) {
      case 'p':
        pawnMoves(pos, from, piece, out);
        break;
      case 'n':
        jump(KNIGHT_TARGETS[from]);
        break;
      case 'b':
        slide(BISHOP_RAYS[from]);
        break;
      case 'r':
        slide(ROOK_RAYS[from]);
        break;
      case 'q':
        slide(QUEEN_RAYS[from]);
        break;
      case 'k':
        jump(KING_TARGETS[from]);
        castlingMoves(pos, from, piece, out);
        break;
    }
  }
  return out;
}

export function legalMoves(pos: Position): Move[] {
  return pseudoLegalMoves(pos).filter((move) => !inCheck(makeMove(pos, move), pos.turn));
}
