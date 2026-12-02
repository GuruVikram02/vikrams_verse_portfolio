import { describe, expect, it } from 'vitest';
import { parseFen, START_FEN } from './fen';
import { makeMove } from './makeMove';
import { legalMoves } from './movegen';
import type { Position } from './types';

/**
 * Perft ("performance test"): count every position reachable in exactly N
 * half-moves and compare with published reference counts. One wrong rule
 * (en passant pins, castling through check, promotions…) changes the total.
 * Reference: https://www.chessprogramming.org/Perft_Results
 */
function perft(pos: Position, depth: number): number {
  const moves = legalMoves(pos);
  if (depth === 1) return moves.length;
  return moves.reduce((sum, move) => sum + perft(makeMove(pos, move), depth - 1), 0);
}

const CASES: { name: string; fen: string; counts: Record<number, number> }[] = [
  { name: 'start position', fen: START_FEN, counts: { 1: 20, 2: 400, 3: 8902, 4: 197281 } },
  {
    name: 'Kiwipete (castling, pins, en passant)',
    fen: 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
    counts: { 1: 48, 2: 2039, 3: 97862 },
  },
  {
    name: 'endgame (en passant discovered checks)',
    fen: '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
    counts: { 1: 14, 2: 191, 3: 2812, 4: 43238 },
  },
  {
    name: 'promotions while in check',
    fen: 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',
    counts: { 1: 6, 2: 264, 3: 9467 },
  },
  {
    name: 'promotion with capture',
    fen: 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',
    counts: { 1: 44, 2: 1486, 3: 62379 },
  },
];

describe('move generation (perft)', () => {
  for (const { name, fen, counts } of CASES) {
    for (const [depth, expected] of Object.entries(counts)) {
      it(`${name}: depth ${depth} = ${expected.toLocaleString('en')}`, { timeout: 30_000 }, () => {
        expect(perft(parseFen(fen), Number(depth))).toBe(expected);
      });
    }
  }
});
