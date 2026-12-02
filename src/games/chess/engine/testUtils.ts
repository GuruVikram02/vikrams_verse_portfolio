import { positionKey } from './fen';
import { makeMove } from './makeMove';
import { legalMoves } from './movegen';
import { toSan } from './san';
import type { Move, Position } from './types';

export function findSan(pos: Position, san: string): Move {
  const move = legalMoves(pos).find((m) => toSan(pos, m) === san);
  if (!move) throw new Error(`${san} is not legal here`);
  return move;
}

/** Plays a space-separated line of SAN moves; returns the final position and repetition history. */
export function playLine(start: Position, line: string) {
  let pos = start;
  const history = [positionKey(pos)];
  for (const san of line.split(' ')) {
    pos = makeMove(pos, findSan(pos, san));
    history.push(positionKey(pos));
  }
  return { pos, history };
}
