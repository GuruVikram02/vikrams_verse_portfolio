import { positionKey } from './fen';
import { inCheck, legalMoves } from './movegen';
import { fileOf, rowOf, typeOf, type Position } from './types';

export type DrawReason = 'stalemate' | 'fifty-move' | 'repetition' | 'insufficient-material';

export type GameStatus =
  | { state: 'playing'; check: boolean }
  /** The side to move has been checkmated. */
  | { state: 'checkmate' }
  | { state: 'draw'; reason: DrawReason };

/** Neither side can possibly mate: bare kings, a lone minor piece, or only same-coloured bishops. */
export function isInsufficientMaterial(pos: Position): boolean {
  const others = pos.board.flatMap((piece, sq) => (piece && typeOf(piece) !== 'k' ? [{ type: typeOf(piece), sq }] : []));
  if (others.length === 0) return true;
  if (others.length === 1) return others[0].type === 'n' || others[0].type === 'b';
  const shade = (sq: number) => (fileOf(sq) + rowOf(sq)) % 2;
  return others.every((o) => o.type === 'b' && shade(o.sq) === shade(others[0].sq));
}

/** @param history keys of every position so far, including the current one. */
export function gameStatus(pos: Position, history: readonly string[] = []): GameStatus {
  const check = inCheck(pos);
  // Checkmate takes precedence over every draw rule.
  if (!legalMoves(pos).length) return check ? { state: 'checkmate' } : { state: 'draw', reason: 'stalemate' };
  if (isInsufficientMaterial(pos)) return { state: 'draw', reason: 'insufficient-material' };
  if (pos.halfmove >= 100) return { state: 'draw', reason: 'fifty-move' };

  const key = positionKey(pos);
  if (history.filter((k) => k === key).length >= 3) return { state: 'draw', reason: 'repetition' };
  return { state: 'playing', check };
}
