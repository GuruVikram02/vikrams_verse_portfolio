import { describe, expect, it } from 'vitest';
import { AI, HUMAN, chooseAiMove, emptyBoard, emptyCells, findWinningLine, isFull, nextFirstMover, type Board } from './logic';

const place = (board: Board, index: number, mark: typeof AI | typeof HUMAN) => board.map((c, i) => (i === index ? mark : c));

/** Explores EVERY human reply; returns how many lines end in a human win. */
function humanWins(board: Board, humanToMove: boolean): number {
  const line = findWinningLine(board);
  if (line) return board[line[0]] === HUMAN ? 1 : 0;
  if (isFull(board)) return 0;
  if (!humanToMove) return humanWins(place(board, chooseAiMove(board, 'commander'), AI), true);
  return emptyCells(board).reduce((sum, i) => sum + humanWins(place(board, i, HUMAN), false), 0);
}

describe('tic-tac-toe', () => {
  it('finds winning lines', () => {
    expect(findWinningLine(emptyBoard())).toBeNull();
    expect(findWinningLine(['X', 'X', 'X', null, 'O', null, 'O', null, null])).toEqual([0, 1, 2]);
    expect(findWinningLine(['O', 'X', 'X', null, 'O', null, 'X', null, 'O'])).toEqual([0, 4, 8]);
  });

  it('chooses who opens', () => {
    expect(nextFirstMover('player', 'player')).toBe('player');
    expect(nextFirstMover('cpu', 'cpu')).toBe('cpu');
    expect(nextFirstMover('alternate', null)).toBe('player');
    expect(nextFirstMover('alternate', 'player')).toBe('cpu');
    expect(nextFirstMover('alternate', 'cpu')).toBe('player');
  });

  it('Commander never loses, whatever the human plays', { timeout: 60_000 }, () => {
    expect(humanWins(emptyBoard(), true)).toBe(0);
    expect(humanWins(emptyBoard(), false)).toBe(0);
  });
});
