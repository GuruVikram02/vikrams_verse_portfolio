import type { ComponentType, LazyExoticComponent } from 'react';
import type { LucideIcon } from 'lucide-react';

/** Games report generic events; the host decides what they mean (e.g. achievements). */
export type GameEvent =
  | { type: 'result'; outcome: 'win' | 'loss' | 'draw' }
  | { type: 'score'; score: number };

export interface GameProps {
  onEvent?: (event: GameEvent) => void;
}

export interface GameDefinition {
  id: string;
  title: string;
  tagline: string;
  icon: LucideIcon;
  Component: LazyExoticComponent<ComponentType<GameProps>>;
}
