import { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import type { GameProps } from '../types';
import { nextFirstMover, type Difficulty, type Starter } from './logic';
import { useTicTacToe, type Phase } from './useTicTacToe';
import styles from './TicTacToe.module.css';

const DIFFICULTIES: { id: Difficulty; label: string; hint: string }[] = [
  { id: 'cadet', label: 'Cadet', hint: 'Easy: mostly random moves' },
  { id: 'pilot', label: 'Pilot', hint: 'Medium: takes wins, usually blocks' },
  { id: 'commander', label: 'Commander', hint: 'Hard: perfect minimax play, unbeatable' },
];

const STARTERS: { id: Starter; label: string; hint: string }[] = [
  { id: 'player', label: 'You', hint: 'You always make the first move' },
  { id: 'cpu', label: 'CPU', hint: 'The computer always opens' },
  { id: 'alternate', label: 'Alternate', hint: 'First move swaps every match' },
];

const END_STATUS: Partial<Record<Phase, string>> = {
  won: 'You beat the computer!',
  lost: 'Computer wins this round',
  draw: 'Draw!',
};

/** Cell centers in a 3x3 viewBox of 300, used to draw the winning strike. */
const center = (i: number) => ({ x: (i % 3) * 100 + 50, y: Math.floor(i / 3) * 100 + 50 });

interface SegmentedProps<T extends string> {
  label: string;
  options: { id: T; label: string; hint: string }[];
  value: T;
  onChange: (value: T) => void;
}

function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div className={styles.setting}>
      <span className={styles.settingLabel}>{label}</span>
      <div className={styles.segmented} role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            title={o.hint}
            onClick={() => onChange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function TicTacToe({ onEvent }: GameProps) {
  const game = useTicTacToe();
  const { board, phase, line, difficulty, starter, firstMover, isOpeningMove, tally } = game;

  useEffect(() => {
    if (phase === 'won') onEvent?.({ type: 'result', outcome: 'win' });
    if (phase === 'lost') onEvent?.({ type: 'result', outcome: 'loss' });
    if (phase === 'draw') onEvent?.({ type: 'result', outcome: 'draw' });
  }, [phase, onEvent]);

  const finished = phase === 'won' || phase === 'lost' || phase === 'draw';
  const nextOpener = nextFirstMover(starter, firstMover) === 'player' ? 'you open' : 'CPU opens';
  const status = finished
    ? `${END_STATUS[phase]} Next match: ${nextOpener}.`
    : phase === 'ai-turn'
      ? isOpeningMove
        ? 'CPU goes first…'
        : 'Computer is thinking…'
      : isOpeningMove
        ? 'You go first: place X'
        : 'Your turn: place X';

  const start = line ? center(line[0]) : null;
  const end = line ? center(line[2]) : null;

  return (
    <div className={styles.game}>
      <div className={styles.toolbar}>
        <Segmented label="Difficulty" options={DIFFICULTIES} value={difficulty} onChange={game.setDifficulty} />
        <Segmented label="First move" options={STARTERS} value={starter} onChange={game.setStarter} />
      </div>

      <p className={styles.status} aria-live="polite" data-phase={phase}>
        {status}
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
            <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} />
          </svg>
        )}
      </div>

      <div className={styles.footer}>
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
        <button
          type="button"
          className={`btn btn-sm ${finished ? 'btn-primary' : 'btn-ghost'}`}
          onClick={game.newMatch}
        >
          <RotateCcw size={14} aria-hidden="true" /> New match
        </button>
      </div>
    </div>
  );
}
