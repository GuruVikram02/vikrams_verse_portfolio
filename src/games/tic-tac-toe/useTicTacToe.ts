import { useEffect, useReducer } from 'react';
import {
  AI,
  HUMAN,
  chooseAiMove,
  emptyBoard,
  findWinningLine,
  isFull,
  type Cell,
  type Difficulty,
} from './logic';

export type Phase = 'ai-turn' | 'player-turn' | 'won' | 'lost' | 'draw';

interface State {
  board: Cell[];
  phase: Phase;
  line: readonly number[] | null;
  difficulty: Difficulty;
  tally: { wins: number; losses: number; draws: number };
}

type Action =
  | { type: 'play'; index: number }
  | { type: 'ai-play'; index: number }
  | { type: 'reset' }
  | { type: 'set-difficulty'; difficulty: Difficulty };

const AI_DELAY_MS = 560;

function settle(state: State, board: Cell[], nextTurn: Phase): State {
  const line = findWinningLine(board);
  if (line) {
    const won = board[line[0]] === HUMAN;
    const tally = { ...state.tally, [won ? 'wins' : 'losses']: state.tally[won ? 'wins' : 'losses'] + 1 };
    return { ...state, board, line, phase: won ? 'won' : 'lost', tally };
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
    case 'reset':
      return { ...state, board: emptyBoard(), line: null, phase: 'ai-turn' };
    case 'set-difficulty':
      return { ...state, difficulty: action.difficulty, board: emptyBoard(), line: null, phase: 'ai-turn' };
  }
}

const initialState: State = {
  board: emptyBoard(),
  phase: 'ai-turn', // the computer opens, as in the original game
  line: null,
  difficulty: 'cadet',
  tally: { wins: 0, losses: 0, draws: 0 },
};

export function useTicTacToe() {
  const [state, dispatch] = useReducer(reducer, initialState);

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
    play: (index: number) => dispatch({ type: 'play', index }),
    reset: () => dispatch({ type: 'reset' }),
    setDifficulty: (difficulty: Difficulty) => dispatch({ type: 'set-difficulty', difficulty }),
  };
}
