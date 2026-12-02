import { useEffect, useReducer } from 'react';
import { storage } from '../../lib/storage';
import {
  AI,
  HUMAN,
  chooseAiMove,
  emptyBoard,
  findWinningLine,
  isFull,
  nextFirstMover,
  type Cell,
  type Difficulty,
  type Mover,
  type Starter,
} from './logic';

export type Phase = 'ai-turn' | 'player-turn' | 'won' | 'lost' | 'draw';

interface Settings {
  difficulty: Difficulty;
  starter: Starter;
}

interface State extends Settings {
  board: Cell[];
  phase: Phase;
  line: readonly number[] | null;
  /** Who opened the current match. */
  firstMover: Mover;
  tally: { wins: number; losses: number; draws: number };
}

type Action =
  | { type: 'play'; index: number }
  | { type: 'ai-play'; index: number }
  | { type: 'new-match' }
  | { type: 'set-difficulty'; difficulty: Difficulty }
  | { type: 'set-starter'; starter: Starter };

const AI_DELAY_MS = 560;
const SETTINGS_KEY = 'gv:ttt:settings';
const DEFAULT_SETTINGS: Settings = { difficulty: 'cadet', starter: 'player' };

/** Fresh board with the right side to move. */
function startMatch(state: State, firstMover: Mover): State {
  return {
    ...state,
    board: emptyBoard(),
    line: null,
    firstMover,
    phase: firstMover === 'cpu' ? 'ai-turn' : 'player-turn',
  };
}

function settle(state: State, board: Cell[], nextTurn: Phase): State {
  const line = findWinningLine(board);
  if (line) {
    const won = board[line[0]] === HUMAN;
    const key = won ? 'wins' : 'losses';
    return { ...state, board, line, phase: won ? 'won' : 'lost', tally: { ...state.tally, [key]: state.tally[key] + 1 } };
  }
  if (isFull(board)) {
    return { ...state, board, phase: 'draw', tally: { ...state.tally, draws: state.tally.draws + 1 } };
  }
  return { ...state, board, phase: nextTurn };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'play': {
      if (state.phase !== 'player-turn' || state.board[action.index]) return state;
      const board = [...state.board];
      board[action.index] = HUMAN;
      return settle(state, board, 'ai-turn');
    }
    case 'ai-play': {
      if (state.phase !== 'ai-turn') return state;
      const board = [...state.board];
      board[action.index] = AI;
      return settle(state, board, 'player-turn');
    }
    case 'new-match':
      return startMatch(state, nextFirstMover(state.starter, state.firstMover));
    case 'set-difficulty':
      // Same opener, new opponent.
      return startMatch({ ...state, difficulty: action.difficulty }, state.firstMover);
    case 'set-starter':
      return startMatch({ ...state, starter: action.starter }, nextFirstMover(action.starter, null));
  }
}

function init(): State {
  const saved = storage.get<Partial<Settings>>(SETTINGS_KEY) ?? {};
  const settings: Settings = { ...DEFAULT_SETTINGS, ...saved };
  const base: State = {
    ...settings,
    board: emptyBoard(),
    phase: 'player-turn',
    line: null,
    firstMover: 'player',
    tally: { wins: 0, losses: 0, draws: 0 },
  };
  return startMatch(base, nextFirstMover(settings.starter, null));
}

export function useTicTacToe() {
  const [state, dispatch] = useReducer(reducer, undefined, init);

  // Remember the visitor's preferred difficulty and opener.
  useEffect(() => {
    storage.set<Settings>(SETTINGS_KEY, { difficulty: state.difficulty, starter: state.starter });
  }, [state.difficulty, state.starter]);

  // The AI "thinks" for a beat so moves feel deliberate.
  useEffect(() => {
    if (state.phase !== 'ai-turn') return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'ai-play', index: chooseAiMove(state.board, state.difficulty) });
    }, AI_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [state.phase, state.board, state.difficulty]);

  return {
    ...state,
    isOpeningMove: state.board.every((cell) => cell === null),
    play: (index: number) => dispatch({ type: 'play', index }),
    newMatch: () => dispatch({ type: 'new-match' }),
    setDifficulty: (difficulty: Difficulty) => dispatch({ type: 'set-difficulty', difficulty }),
    setStarter: (starter: Starter) => dispatch({ type: 'set-starter', starter }),
  };
}
