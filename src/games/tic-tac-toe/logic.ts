/**
 * Pure tic-tac-toe rules and AI. No React, no DOM, so it's trivially unit-testable.
 */
export type Mark = 'X' | 'O';
export type Cell = Mark | null;
export type Board = readonly Cell[];
export type Difficulty = 'cadet' | 'pilot' | 'commander';
/** Who opens each match. 'alternate' swaps every new match. */
export type Starter = 'player' | 'cpu' | 'alternate';
export type Mover = 'player' | 'cpu';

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
const chance = (probability: number) => Math.random() < probability;

/** Opening squares a decent player uses; varied so games don't all start the same. */
const STRONG_OPENINGS = [0, 2, 4, 6, 8];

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

/**
 * Cadet (easy): plays mostly at random. Only sometimes notices its own winning
 * move or your threat, so an attentive player wins most games.
 */
function cadetMove(board: Board): number {
  const win = findFinishingMove(board, AI);
  if (win !== null && chance(0.6)) return win;

  const block = findFinishingMove(board, HUMAN);
  if (block !== null && chance(0.35)) return block;

  return pickRandom(emptyCells(board));
}

/** Pilot (medium): always takes a win, usually blocks, prefers strong squares. */
function pilotMove(board: Board): number {
  const open = emptyCells(board);
  if (open.length === 9) return pickRandom(STRONG_OPENINGS);

  const win = findFinishingMove(board, AI);
  if (win !== null) return win;

  const block = findFinishingMove(board, HUMAN);
  if (block !== null && chance(0.8)) return block;

  const strong = STRONG_OPENINGS.filter((i) => !board[i]);
  return strong.length && chance(0.7) ? pickRandom(strong) : pickRandom(open);
}

/** Commander (hard): perfect play. You can draw, but you can't win. */
function commanderMove(board: Board): number {
  const open = emptyCells(board);
  if (open.length === 9) return pickRandom(STRONG_OPENINGS); // vary openings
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

const STRATEGIES: Record<Difficulty, (board: Board) => number> = {
  cadet: cadetMove,
  pilot: pilotMove,
  commander: commanderMove,
};

export function chooseAiMove(board: Board, difficulty: Difficulty): number {
  return STRATEGIES[difficulty](board);
}

/** Who opens the next match, given the starter setting and who opened the last one. */
export function nextFirstMover(starter: Starter, previous: Mover | null): Mover {
  if (starter === 'alternate') return previous === 'player' ? 'cpu' : 'player';
  return starter;
}
