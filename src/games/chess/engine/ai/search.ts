import { positionKey } from '../fen';
import { makeMove } from '../makeMove';
import { inCheck, legalMoves, pseudoLegalMoves } from '../movegen';
import { typeOf, type Move, type Position } from '../types';
import { evaluate, PIECE_VALUE } from './evaluate';

export type Difficulty = 'cadet' | 'pilot' | 'commander';

interface Level {
  maxDepth: number;
  /** Stop deepening after this long and use the last finished depth. */
  budgetMs: number;
  /** Follow captures to a quiet position before scoring. Without it the AI overlooks recaptures. */
  quiescence: boolean;
  /** Pick at random among moves within this many centipawns of the best. */
  margin: number;
  /** Chance of ignoring the search and playing any legal move. */
  blunderRate: number;
}

/** All difficulty tuning lives here. */
export const LEVELS: Record<Difficulty, Level> = {
  cadet: { maxDepth: 1, budgetMs: 1000, quiescence: false, margin: 80, blunderRate: 0.25 },
  pilot: { maxDepth: 2, budgetMs: 1000, quiescence: true, margin: 25, blunderRate: 0 },
  commander: { maxDepth: 4, budgetMs: 1200, quiescence: true, margin: 0, blunderRate: 0 },
};

const MATE = 100_000;
const CLOCK_CHECK_INTERVAL = 512;

class SearchTimeout extends Error {}

/** Try promising moves first (valuable victim, cheap attacker): alpha-beta prunes far more that way. */
function orderScore(move: Move): number {
  const capture = move.captured ? 10 * PIECE_VALUE[typeOf(move.captured)] - PIECE_VALUE[typeOf(move.piece)] + 1000 : 0;
  return capture + (move.promotion ? PIECE_VALUE[move.promotion] : 0);
}
const ordered = (moves: Move[]) => moves.sort((a, b) => orderScore(b) - orderScore(a));

class Searcher {
  private nodes = 0;

  constructor(
    private readonly level: Level,
    private readonly deadline: number,
  ) {}

  /** Best achievable score for the side to move, searching `depth` half-moves (negamax alpha-beta). */
  negamax(pos: Position, depth: number, alpha: number, beta: number, ply: number): number {
    this.checkClock();
    if (pos.halfmove >= 100) return 0;
    if (depth === 0) return this.level.quiescence ? this.quiesce(pos, alpha, beta) : evaluate(pos);

    let best = -Infinity;
    for (const move of ordered(pseudoLegalMoves(pos))) {
      const next = makeMove(pos, move);
      if (inCheck(next, pos.turn)) continue;
      best = Math.max(best, -this.negamax(next, depth - 1, -beta, -alpha, ply + 1));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    // No legal move: checkmate (sooner is worse) or stalemate.
    if (best === -Infinity) return inCheck(pos) ? -(MATE - ply) : 0;
    return best;
  }

  /** Keep searching captures until the position is quiet, so we never stop mid-exchange. */
  private quiesce(pos: Position, alpha: number, beta: number): number {
    this.checkClock();
    let best = evaluate(pos); // the side to move may always decline to capture
    if (best >= beta) return best;
    alpha = Math.max(alpha, best);

    for (const move of ordered(pseudoLegalMoves(pos).filter((m) => m.captured || m.promotion === 'q'))) {
      const next = makeMove(pos, move);
      if (inCheck(next, pos.turn)) continue;
      best = Math.max(best, -this.quiesce(next, -beta, -alpha));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  }

  private checkClock() {
    if (++this.nodes % CLOCK_CHECK_INTERVAL === 0 && performance.now() > this.deadline) throw new SearchTimeout();
  }
}

function shuffle<T>(items: T[], random: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Picks a move for the side to move, or null if the game is over.
 * @param history position keys so far; repeating one is scored as a draw.
 * @param random injectable for deterministic tests.
 */
export function chooseMove(
  pos: Position,
  difficulty: Difficulty,
  history: readonly string[] = [],
  random: () => number = Math.random,
): Move | null {
  const level = LEVELS[difficulty];
  let moves = ordered(shuffle(legalMoves(pos), random)); // stable sort: equal moves stay shuffled
  if (!moves.length) return null;
  if (random() < level.blunderRate) return moves[Math.floor(random() * moves.length)];

  const searcher = new Searcher(level, performance.now() + level.budgetMs);
  const seen = new Set(history);
  let candidates = [moves[0]];

  // Iterative deepening: each finished depth improves the ordering of the next.
  for (let depth = 1; depth <= level.maxDepth; depth++) {
    const scored: { move: Move; score: number }[] = [];
    let best = -Infinity;
    try {
      for (const move of moves) {
        const next = makeMove(pos, move);
        // The window is widened by `margin`, so every near-best move gets an exact score.
        const alpha = best - level.margin - 1;
        const score = seen.has(positionKey(next)) ? 0 : -searcher.negamax(next, depth - 1, -Infinity, -alpha, 1);
        scored.push({ move, score });
        best = Math.max(best, score);
      }
    } catch (error) {
      if (error instanceof SearchTimeout) break;
      throw error;
    }
    scored.sort((a, b) => b.score - a.score);
    candidates = scored.filter((s) => s.score >= best - level.margin).map((s) => s.move);
    moves = scored.map((s) => s.move);
    if (best > MATE / 2) break; // forced mate found
  }
  return level.margin ? candidates[Math.floor(random() * candidates.length)] : candidates[0];
}
