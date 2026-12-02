import { useEffect, useMemo, useReducer, useRef } from 'react';
import { storage } from '../../lib/storage';
import { EngineClient } from './engineClient';
import { LEVELS, type Difficulty } from './engine/ai/search';
import { parseFen, positionKey, START_FEN } from './engine/fen';
import { makeMove } from './engine/makeMove';
import { legalMoves } from './engine/movegen';
import { gameStatus } from './engine/rules';
import { toSan } from './engine/san';
import { colorOf, type Color, type Move, type Position, type PromotionType, type Square } from './engine/types';

export type Side = 'white' | 'black' | 'random';

interface Settings {
  difficulty: Difficulty;
  side: Side;
}

/** One half-move and the position it led to. */
export interface Ply {
  move: Move;
  san: string;
  position: Position;
}

interface State extends Settings {
  playerColor: Color;
  plies: Ply[];
  selected: Square | null;
  /** The four promotion options, while the player is choosing one. */
  promotion: Move[] | null;
  flipped: boolean;
}

type Action =
  | { type: 'click-square'; square: Square }
  | { type: 'promote'; piece: PromotionType }
  | { type: 'cancel-promotion' }
  | { type: 'ai-move'; move: Move }
  | { type: 'undo' }
  | { type: 'flip' }
  | { type: 'new-game' }
  | { type: 'set-difficulty'; difficulty: Difficulty }
  | { type: 'set-side'; side: Side };

const START = parseFen(START_FEN);
const SETTINGS_KEY = 'gv:chess:settings';
const SIDES: Side[] = ['white', 'black', 'random'];
/** Minimum "thinking" time, so instant replies don't feel abrupt. */
const MIN_THINK_MS = 450;

const currentPosition = (state: State) => state.plies[state.plies.length - 1]?.position ?? START;
const isPlayerTurn = (state: State) => currentPosition(state).turn === state.playerColor;
const hasPlayerMoved = (state: State) => state.plies.some((ply) => colorOf(ply.move.piece) === state.playerColor);
const historyKeys = (plies: Ply[]) => [START, ...plies.map((ply) => ply.position)].map(positionKey);

function pickColor(side: Side): Color {
  if (side === 'random') return Math.random() < 0.5 ? 'w' : 'b';
  return side === 'white' ? 'w' : 'b';
}

const newGame = ({ difficulty, side }: Settings): State => ({
  difficulty,
  side,
  playerColor: pickColor(side),
  plies: [],
  selected: null,
  promotion: null,
  flipped: false,
});

function applyMove(state: State, move: Move): State {
  const before = currentPosition(state);
  const ply: Ply = { move, san: toSan(before, move), position: makeMove(before, move) };
  return { ...state, plies: [...state.plies, ply], selected: null, promotion: null };
}

function clickSquare(state: State, square: Square): State {
  const position = currentPosition(state);
  if (!isPlayerTurn(state) || state.promotion) return state;
  if (gameStatus(position, historyKeys(state.plies)).state !== 'playing') return state;

  const options =
    state.selected === null ? [] : legalMoves(position).filter((m) => m.from === state.selected && m.to === square);
  if (options.length > 1) return { ...state, promotion: options };
  if (options.length === 1) return applyMove(state, options[0]);

  const piece = position.board[square];
  const selectable = piece && colorOf(piece) === state.playerColor && square !== state.selected;
  return { ...state, selected: selectable ? square : null };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'click-square':
      return clickSquare(state, action.square);
    case 'promote': {
      const move = state.promotion?.find((m) => m.promotion === action.piece);
      return move ? applyMove(state, move) : state;
    }
    case 'cancel-promotion':
      return { ...state, promotion: null, selected: null };
    case 'ai-move':
      return isPlayerTurn(state) ? state : applyMove(state, action.move);
    case 'undo':
      if (!hasPlayerMoved(state)) return state;
      // Back to the player's previous decision: their move, plus the reply if there was one.
      return { ...state, plies: state.plies.slice(0, isPlayerTurn(state) ? -2 : -1), selected: null, promotion: null };
    case 'flip':
      return { ...state, flipped: !state.flipped };
    case 'new-game':
      return newGame(state);
    case 'set-difficulty':
      return { ...state, difficulty: action.difficulty }; // applies from the engine's next move
    case 'set-side': {
      const next = { ...state, side: action.side };
      return hasPlayerMoved(state) ? next : newGame(next); // never throw away a game in progress
    }
  }
}

function init(): State {
  const saved = storage.get<Partial<Settings>>(SETTINGS_KEY);
  return newGame({
    difficulty: saved?.difficulty && saved.difficulty in LEVELS ? saved.difficulty : 'cadet',
    side: saved?.side && SIDES.includes(saved.side) ? saved.side : 'white',
  });
}

export function useChess() {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const { plies, difficulty, side, playerColor, selected } = state;
  const position = currentPosition(state);
  const engineRef = useRef<EngineClient | null>(null);

  const history = useMemo(() => historyKeys(plies), [plies]);
  const status = useMemo(() => gameStatus(position, history), [position, history]);
  const targets = useMemo(
    () => new Set(selected === null ? [] : legalMoves(position).filter((m) => m.from === selected).map((m) => m.to)),
    [position, selected],
  );
  const thinking = status.state === 'playing' && position.turn !== playerColor;

  useEffect(() => {
    storage.set<Settings>(SETTINGS_KEY, { difficulty, side });
  }, [difficulty, side]);

  useEffect(() => {
    const engine = new EngineClient();
    engineRef.current = engine;
    return () => engine.dispose();
  }, []);

  // Ask the engine for a move whenever it is its turn. Undo or a new game cancels the search.
  useEffect(() => {
    const engine = engineRef.current;
    if (!thinking || !engine) return;
    let timer = 0;
    const startedAt = performance.now();
    engine.search({ position, history, difficulty }, (move) => {
      if (!move) return;
      const wait = Math.max(0, MIN_THINK_MS - (performance.now() - startedAt));
      timer = window.setTimeout(() => dispatch({ type: 'ai-move', move }), wait);
    });
    return () => {
      engine.cancel();
      window.clearTimeout(timer);
    };
  }, [thinking, position, history, difficulty]);

  return {
    ...state,
    position,
    status,
    targets,
    thinking,
    lastMove: plies[plies.length - 1]?.move ?? null,
    canUndo: hasPlayerMoved(state),
    /** The side setting was changed mid-game and takes effect with the next one. */
    sideChangePending: side !== 'random' && pickColor(side) !== playerColor,
    clickSquare: (square: Square) => dispatch({ type: 'click-square', square }),
    promote: (piece: PromotionType) => dispatch({ type: 'promote', piece }),
    cancelPromotion: () => dispatch({ type: 'cancel-promotion' }),
    undo: () => dispatch({ type: 'undo' }),
    flip: () => dispatch({ type: 'flip' }),
    newGame: () => dispatch({ type: 'new-game' }),
    setDifficulty: (next: Difficulty) => dispatch({ type: 'set-difficulty', difficulty: next }),
    setSide: (next: Side) => dispatch({ type: 'set-side', side: next }),
  };
}
