import { describe, expect, it } from 'vitest';
import { parseFen, positionKey, START_FEN } from '../fen';
import { makeMove } from '../makeMove';
import { legalMoves } from '../movegen';
import { gameStatus } from '../rules';
import { toSan } from '../san';
import { evaluate } from './evaluate';
import { chooseMove, type Difficulty } from './search';

const pick = (fen: string, difficulty: Difficulty) => {
  const pos = parseFen(fen);
  const move = chooseMove(pos, difficulty);
  return move && toSan(pos, move);
};

describe('evaluate', () => {
  it('is balanced at the start and symmetric between colours', () => {
    expect(evaluate(parseFen(START_FEN))).toBeCloseTo(0);
    const white = evaluate(parseFen('4k3/8/8/8/8/2N5/PPP5/4K3 w - - 0 1'));
    const black = evaluate(parseFen('4k3/ppp5/2n5/8/8/8/8/4K3 b - - 0 1'));
    expect(white).toBe(black);
  });
});

describe('chooseMove', () => {
  it.each<Difficulty>(['pilot', 'commander'])('%s finds mate in one', (level) => {
    expect(pick('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', level)).toBe('Ra8#');
  });

  it('commander finds mate in two', () => {
    // Two rooks: cut the king off on the 7th rank, then mate on the 8th.
    let pos = parseFen('4k3/8/R7/1R6/8/8/8/4K3 w - - 0 1');
    for (let i = 0; i < 3; i++) pos = makeMove(pos, chooseMove(pos, 'commander')!);
    expect(gameStatus(pos).state).toBe('checkmate');
  });

  it.each<Difficulty>(['pilot', 'commander'])('%s takes a hanging queen', (level) => {
    expect(pick('4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1', level)).toBe('Nxd5');
  });

  it.each<Difficulty>(['pilot', 'commander'])('%s declines a defended pawn', (level) => {
    expect(pick('4k3/8/2p5/3p4/8/8/3Q4/4K3 w - - 0 1', level)).not.toBe('Qxd5');
  });

  it('returns null when the game is over', () => {
    expect(pick('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', 'commander')).toBeNull();
  });

  it('avoids repeating a position when winning', () => {
    const pos = parseFen('7k/8/8/8/8/8/8/KQ6 w - - 0 1');
    const fixedRandom = () => 0.5;
    const first = chooseMove(pos, 'commander', [], fixedRandom)!;
    const second = chooseMove(pos, 'commander', [positionKey(makeMove(pos, first))], fixedRandom)!;
    expect(second).not.toEqual(first);
  });

  it.each<Difficulty>(['cadet', 'pilot'])('%s only ever plays legal moves', { timeout: 30_000 }, (level) => {
    let pos = parseFen(START_FEN);
    for (let i = 0; i < 80 && gameStatus(pos).state === 'playing'; i++) {
      const move = chooseMove(pos, level)!;
      expect(legalMoves(pos)).toContainEqual(move);
      pos = makeMove(pos, move);
    }
  });
});
