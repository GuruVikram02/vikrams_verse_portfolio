import type { EngineRequest, EngineResponse } from './engine/ai/engine.worker';
import { chooseMove } from './engine/ai/search';
import type { Move } from './engine/types';

type SearchInput = Omit<EngineRequest, 'id'>;

/**
 * Talks to the search worker. Only the latest request is answered: replies to
 * cancelled or superseded searches are dropped. If the worker can't start, the
 * search runs on the main thread instead.
 */
export class EngineClient {
  private worker: Worker | null = null;
  private currentId = 0;
  private pending: { input: SearchInput; onMove: (move: Move | null) => void } | null = null;

  constructor() {
    try {
      this.worker = new Worker(new URL('./engine/ai/engine.worker.ts', import.meta.url), { type: 'module' });
      this.worker.onmessage = ({ data }: MessageEvent<EngineResponse>) => this.settle(data.id, data.move);
      this.worker.onerror = () => {
        this.worker?.terminate();
        this.worker = null;
        this.searchHere();
      };
    } catch {
      this.worker = null;
    }
  }

  search(input: SearchInput, onMove: (move: Move | null) => void) {
    this.currentId += 1;
    this.pending = { input, onMove };
    if (this.worker) this.worker.postMessage({ id: this.currentId, ...input } satisfies EngineRequest);
    else this.searchHere();
  }

  cancel() {
    this.pending = null;
  }

  dispose() {
    this.cancel();
    this.worker?.terminate();
  }

  private searchHere() {
    const id = this.currentId;
    window.setTimeout(() => {
      if (!this.pending || id !== this.currentId) return;
      const { position, difficulty, history } = this.pending.input;
      this.settle(id, chooseMove(position, difficulty, history));
    }, 0);
  }

  private settle(id: number, move: Move | null) {
    if (id !== this.currentId || !this.pending) return;
    const { onMove } = this.pending;
    this.pending = null;
    onMove(move);
  }
}
