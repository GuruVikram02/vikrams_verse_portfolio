import type { Move, Position } from '../types';
import { chooseMove, type Difficulty } from './search';

export interface EngineRequest {
  id: number;
  position: Position;
  history: string[];
  difficulty: Difficulty;
}

export interface EngineResponse {
  id: number;
  move: Move | null;
}

/** Runs the search off the main thread so the page stays smooth while the AI thinks. */
self.onmessage = ({ data }: MessageEvent<EngineRequest>) => {
  const response: EngineResponse = { id: data.id, move: chooseMove(data.position, data.difficulty, data.history) };
  self.postMessage(response);
};
