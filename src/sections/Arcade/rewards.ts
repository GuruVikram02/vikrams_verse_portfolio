import type { AchievementId } from '../../features/achievements/definitions';
import type { GameEvent } from '../../games/types';

const EXTERMINATOR_SCORE = 500;

/**
 * Which achievement, if any, a game event earns. Keyed by game id, so games
 * stay unaware of achievements and one game's result can't unlock another's.
 */
export const REWARDS: Record<string, (event: GameEvent) => AchievementId | null> = {
  'bug-blaster': (event) => (event.type === 'score' && event.score >= EXTERMINATOR_SCORE ? 'exterminator' : null),
  'tic-tac-toe': (event) => (event.type === 'result' && event.outcome !== 'loss' ? 'strategist' : null),
  chess: (event) => (event.type === 'result' && event.outcome === 'win' ? 'grandmaster' : null),
};
