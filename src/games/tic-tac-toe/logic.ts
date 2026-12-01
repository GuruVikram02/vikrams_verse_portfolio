/**
 * Pure tic-tac-toe rules and AI. No React, no DOM, so it's trivially unit-testable.
 */
export type Mark = 'X' | 'O';
export type Cell = Mark | null;
export type Board = readonly Cell[];
export type Difficulty = 'cadet' | 'commander';

export const HUMAN: Mark = 'X';
export const AI: Mark = 'O';

export const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export const emptyBoard = (): Cell[] => Array<Cell>(9).fill(null);

export function findWinningLine(board: Board): readonly [number, number, number] | null {
  return LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]) ?? null;
}

export function emptyCells(board: Board): number[] {
  return board.flatMap((cell, i) => (cell ? [] : [i]));
}

export function isFull(board: Board): boolean {
  return board.every(Boolean);
}

const place = (board: Board, index: number, mark: Mark): Cell[] => {
  const next = [...board];
  next[index] = mark;
  return next;
};

const pickRandom = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

/** Find a cell that immediately completes a line for `mark`. */
function findFinishingMove(board: Board, mark: Mark): number | null {
  return emptyCells(board).find((i) => findWinningLine(place(board, i, mark))) ?? null;
}

/** Negamax-style minimax with depth so the AI prefers faster wins and slower losses. */
function minimax(board: Board, turn: Mark, depth: number): number {
  const line = findWinningLine(board);
  if (line) return board[line[0]] === AI ? 10 - depth : depth - 10;
  if (isFull(board)) return 0;

  const scores = emptyCells(board).map((i) => minimax(place(board, i, turn), turn === AI ? HUMAN : AI, depth + 1));
  return turn === AI ? Math.max(...scores) : Math.min(...scores);
}

/** Cadet: wins if it can, usually blocks, otherwise plays center/corners. Beatable. */
function cadetMove(board: Board): number {
  const win = findFinishingMove(board, AI);
  if (win !== null) return win;

  const block = findFinishingMove(board, HUMAN);
  if (block !== null && Math.random() < 0.75) return block;

  if (!board[4]) return 4;
  const corners = [0, 2, 6, 8].filter((i) => !board[i]);
  return corners.length ? pickRandom(corners) : pickRandom(emptyCells(board));
}

/** Commander: perfect play. You can draw, but you can't win. */
function commanderMove(board: Board): number {
  const open = emptyCells(board);
  if (open.length === 9) return pickRandom([0, 2, 4, 6, 8]); // vary openings
  let best = -Infinity;
  let bestMoves: number[] = [];
  for (const i of open) {
    const score = minimax(place(board, i, AI), HUMAN, 1);
    if (score > best) {
      best = score;
      bestMoves = [i];
    } else if (score === best) {
      bestMoves.push(i);
    }
  }
  return pickRandom(bestMoves);
}

export function chooseAiMove(board: Board, difficulty: Difficulty): number {
  return difficulty === 'commander' ? commanderMove(board) : cadetMove(board);
}
