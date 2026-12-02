import { describe, expect, it } from 'vitest';
import { parseFen, START_FEN, toFen } from './fen';
import { gameStatus, isInsufficientMaterial } from './rules';
import { playLine } from './testUtils';

describe('FEN', () => {
  it.each([
    START_FEN,
    'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
    '8/8/8/3pP3/8/8/8/K6k w - d6 0 12',
  ])('round-trips %s', (fen) => {
    expect(toFen(parseFen(fen))).toBe(fen);
  });
});

describe('gameStatus', () => {
  it("detects fool's mate", () => {
    const { pos, history } = playLine(parseFen(START_FEN), 'f3 e5 g4 Qh4#');
    expect(gameStatus(pos, history)).toEqual({ state: 'checkmate' });
  });

  it('detects check', () => {
    expect(gameStatus(parseFen('4k3/8/8/8/8/8/4R3/4K3 b - - 0 1'))).toEqual({ state: 'playing', check: true });
  });

  it('detects stalemate', () => {
    expect(gameStatus(parseFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'))).toEqual({ state: 'draw', reason: 'stalemate' });
  });

  it('draws on the third repetition, not the second', () => {
    const shuffle = 'Nf3 Nf6 Ng1 Ng8';
    const twice = playLine(parseFen(START_FEN), shuffle);
    expect(gameStatus(twice.pos, twice.history).state).toBe('playing');
    const thrice = playLine(parseFen(START_FEN), `${shuffle} ${shuffle}`);
    expect(gameStatus(thrice.pos, thrice.history)).toEqual({ state: 'draw', reason: 'repetition' });
  });

  it('applies the fifty-move rule, but checkmate wins over it', () => {
    expect(gameStatus(parseFen('4k3/8/8/8/8/8/4R3/4K3 w - - 99 80')).state).toBe('playing');
    expect(gameStatus(parseFen('4k3/8/8/8/8/8/R7/4K3 w - - 100 80'))).toEqual({ state: 'draw', reason: 'fifty-move' });
    expect(gameStatus(parseFen('R5k1/5ppp/8/8/8/8/8/4K3 b - - 100 80'))).toEqual({ state: 'checkmate' });
  });

  it.each([
    ['K v K', '4k3/8/8/8/8/8/8/4K3 w - - 0 1', true],
    ['K+B v K', '4k3/8/8/8/8/8/8/3BK3 w - - 0 1', true],
    ['K+N v K', '4k3/8/8/8/8/8/8/3NK3 w - - 0 1', true],
    ['same-coloured bishops', '2b1k3/8/8/8/8/8/8/4KB2 w - - 0 1', true],
    ['opposite-coloured bishops', '2b1k3/8/8/8/8/8/8/2B1K3 w - - 0 1', false],
    ['K+P v K', '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', false],
    ['K+R v K', '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', false],
  ])('insufficient material: %s', (_, fen, expected) => {
    expect(isInsufficientMaterial(parseFen(fen))).toBe(expected);
  });
});
