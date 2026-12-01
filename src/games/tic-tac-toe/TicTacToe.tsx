import { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import type { GameProps } from '../types';
import type { Difficulty } from './logic';
import { useTicTacToe, type Phase } from './useTicTacToe';
import styles from './TicTacToe.module.css';

const STATUS: Record<Phase, string> = {
  'ai-turn': 'Computer is thinking…',
  'player-turn': 'Your turn: place X',
  won: 'You beat the computer!',
  lost: 'Computer wins this round',
  draw: 'Draw. Hit “New match” to go again',
};

const DIFFICULTIES: { id: Difficulty; label: string; hint: string }[] = [
  { id: 'cadet', label: 'Cadet', hint: 'Beatable' },
  { id: 'commander', label: 'Commander', hint: 'Minimax: perfect play' },
];

/** Cell centers in a 3x3 viewBox of 300, used to draw the winning strike. */
const center = (i: number) => ({ x: (i % 3) * 100 + 50, y: Math.floor(i / 3) * 100 + 50 });

export default function TicTacToe({ onEvent }: GameProps) {
  const game = useTicTacToe();
  const { board, phase, line, difficulty, tally } = game;

  useEffect(() => {
    if (phase === 'won') onEvent?.({ type: 'result', outcome: 'win' });
    if (phase === 'lost') onEvent?.({ type: 'result', outcome: 'loss' });
    if (phase === 'draw') onEvent?.({ type: 'result', outcome: 'draw' });
  }, [phase, onEvent]);

  const start = line ? center(line[0]) : null;
  const end = line ? center(line[2]) : null;

  return (
    <div className={styles.game}>
      <div className={styles.toolbar}>
        <div className={styles.difficulty} role="radiogroup" aria-label="AI difficulty">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={difficulty === d.id}
              title={d.hint}
              onClick={() => game.setDifficulty(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={game.reset}>
          <RotateCcw size={14} aria-hidden="true" /> New match
        </button>
      </div>

      <p className={styles.status} aria-live="polite" data-phase={phase}>
        {STATUS[phase]}
      </p>

      <div className={styles.boardWrap}>
        <div className={styles.board}>
          {board.map((cell, i) => (
            <button
              key={i}
              type="button"
              className={styles.cell}
              data-mark={cell ?? undefined}
              data-win={line?.includes(i) || undefined}
              onClick={() => game.play(i)}
              disabled={phase !== 'player-turn' || Boolean(cell)}
              aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}${cell ? `: ${cell}` : ''}`}
            >
              {cell}
            </button>
          ))}
        </div>
        {start && end && (
          <svg className={styles.strike} viewBox="0 0 300 300" aria-hidden="true">
            <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} data-winner={phase} />
          </svg>
        )}
      </div>

      <dl className={styles.tally}>
        <div>
          <dt>You</dt>
          <dd>{tally.wins}</dd>
        </div>
        <div>
          <dt>Draws</dt>
          <dd>{tally.draws}</dd>
        </div>
        <div>
          <dt>CPU</dt>
          <dd>{tally.losses}</dd>
        </div>
      </dl>
    </div>
  );
}
