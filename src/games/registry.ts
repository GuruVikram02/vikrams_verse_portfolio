import { lazy } from 'react';
import { Bug, Crown, Grid3x3 } from 'lucide-react';
import type { GameDefinition } from './types';

/**
 * Arcade cartridges. To add a game: build a component that accepts GameProps
 * as a default export, then add one entry here. Each game is code-split and
 * only downloaded when a visitor selects it.
 */
export const GAMES: GameDefinition[] = [
  {
    id: 'bug-blaster',
    title: 'Bug Blaster',
    tagline: 'Squash production bugs before they ship',
    icon: Bug,
    Component: lazy(() => import('./bug-blaster/BugBlaster')),
  },
  {
    id: 'tic-tac-toe',
    title: 'Orbital Tic-Tac-Toe',
    tagline: 'Three in a row vs. a minimax AI',
    icon: Grid3x3,
    Component: lazy(() => import('./tic-tac-toe/TicTacToe')),
  },
  {
    id: 'chess',
    title: 'Nebula Chess',
    tagline: 'Full rules vs. an alpha-beta engine',
    icon: Crown,
    Component: lazy(() => import('./chess/Chess')),
  },
];
