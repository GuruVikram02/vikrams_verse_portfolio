import { describe, expect, it } from 'vitest';
import { parseFen, START_FEN } from './fen';
import { legalMoves } from './movegen';
import { toSan } from './san';
import { playLine } from './testUtils';

const allSan = (fen: string) => {
  const pos = parseFen(fen);
  return legalMoves(pos).map((m) => toSan(pos, m));
};

describe('SAN', () => {
  it('writes castling both ways', () => {
    expect(allSan('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')).toEqual(expect.arrayContaining(['O-O', 'O-O-O']));
  });

  it('writes promotions, with check and capture', () => {
    expect(allSan('3r3k/4P3/8/8/8/8/8/K7 w - - 0 1')).toEqual(expect.arrayContaining(['e8=Q+', 'e8=N', 'exd8=Q+']));
  });

  it('disambiguates by file, then rank, then both', () => {
    expect(allSan('4k3/8/8/8/8/8/8/R4RK1 w - - 0 1')).toEqual(expect.arrayContaining(['Rad1', 'Rfd1']));
    expect(allSan('7k/R7/8/8/8/8/8/R3K3 w - - 0 1')).toEqual(expect.arrayContaining(['R1a4', 'R7a4']));
    expect(allSan('8/2k5/8/8/4Q2Q/8/K7/7Q w - - 0 1')).toContain('Qh4e1');
  });

  it('writes en passant as a pawn capture', () => {
    const { pos } = playLine(parseFen(START_FEN), 'e4 a6 e5 d5');
    expect(legalMoves(pos).map((m) => toSan(pos, m))).toContain('exd6');
  });

  it('marks checkmate', () => {
    expect(allSan('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1')).toContain('Ra8#');
  });
});
