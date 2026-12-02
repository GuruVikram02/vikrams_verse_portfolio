import { makeMove } from './makeMove';
import { inCheck, legalMoves } from './movegen';
import { fileOf, rowOf, squareName, typeOf, type Move, type Position } from './types';

/** Standard Algebraic Notation for a legal move, e.g. "Nbd7", "exd6", "O-O", "e8=Q#". */
export function toSan(pos: Position, move: Move): string {
  const next = makeMove(pos, move);
  const suffix = inCheck(next) ? (legalMoves(next).length ? '+' : '#') : '';
  if (move.special === 'castle') return (move.to > move.from ? 'O-O' : 'O-O-O') + suffix;

  const type = typeOf(move.piece);
  const capture = move.captured ? 'x' : '';
  const origin = squareName(move.from);
  const target = squareName(move.to);

  if (type === 'p') {
    const promotion = move.promotion ? `=${move.promotion.toUpperCase()}` : '';
    return (capture ? origin[0] : '') + capture + target + promotion + suffix;
  }

  // Disambiguate when another piece of the same type could reach the same square.
  const rivals = legalMoves(pos).filter((m) => m.piece === move.piece && m.to === move.to && m.from !== move.from);
  let hint = '';
  if (rivals.length) {
    if (rivals.every((r) => fileOf(r.from) !== fileOf(move.from))) hint = origin[0];
    else if (rivals.every((r) => rowOf(r.from) !== rowOf(move.from))) hint = origin[1];
    else hint = origin;
  }
  return type.toUpperCase() + hint + capture + target + suffix;
}
