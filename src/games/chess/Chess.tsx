import { useEffect } from 'react';
import { FlipVertical2, RotateCcw, Undo2 } from 'lucide-react';
import { Segmented, type SegmentedOption } from '../shared/Segmented';
import type { GameProps } from '../types';
import { Board } from './Board';
import type { Difficulty } from './engine/ai/search';
import type { DrawReason } from './engine/rules';
import { opposite } from './engine/types';
import { PromotionPicker } from './PromotionPicker';
import { Captured, MoveList } from './SidePanel';
import { useChess, type Side } from './useChess';
import styles from './Chess.module.css';

const DIFFICULTIES: SegmentedOption<Difficulty>[] = [
  { id: 'cadet', label: 'Cadet', hint: 'Easy: looks one move ahead and often slips up' },
  { id: 'pilot', label: 'Pilot', hint: 'Medium: spots short tactics' },
  { id: 'commander', label: 'Commander', hint: 'Hard: searches several moves deep' },
];

const SIDES: SegmentedOption<Side>[] = [
  { id: 'white', label: 'White', hint: 'You move first' },
  { id: 'black', label: 'Black', hint: 'The engine moves first' },
  { id: 'random', label: 'Random', hint: 'A coin toss every game' },
];

const DRAW_TEXT: Record<DrawReason, string> = {
  stalemate: 'Draw by stalemate',
  'fifty-move': 'Draw by the fifty-move rule',
  repetition: 'Draw by repetition',
  'insufficient-material': 'Draw: not enough pieces left to mate',
};

type Game = ReturnType<typeof useChess>;
type Outcome = 'win' | 'loss' | 'draw' | null;

function getOutcome({ status, position, playerColor }: Game): Outcome {
  if (status.state === 'playing') return null;
  if (status.state === 'draw') return 'draw';
  return position.turn === playerColor ? 'loss' : 'win';
}

function getMessage({ status, thinking, playerColor }: Game, outcome: Outcome): string {
  if (status.state === 'draw') return DRAW_TEXT[status.reason];
  if (status.state === 'checkmate') return outcome === 'win' ? 'Checkmate. You win!' : 'Checkmate. The engine wins';
  if (thinking) return 'Engine is thinking…';
  if (status.check) return 'Check! Protect your king';
  return `Your move (${playerColor === 'w' ? 'White' : 'Black'})`;
}

export default function Chess({ onEvent }: GameProps) {
  const game = useChess();
  const { position, status, playerColor, plies } = game;
  const engineColor = opposite(playerColor);
  const outcome = getOutcome(game);
  const check = status.state === 'checkmate' || (status.state === 'playing' && status.check);

  useEffect(() => {
    if (outcome) onEvent?.({ type: 'result', outcome });
  }, [outcome, onEvent]);

  return (
    <div className={styles.game}>
      <div className={styles.toolbar}>
        <Segmented label="Difficulty" options={DIFFICULTIES} value={game.difficulty} onChange={game.setDifficulty} />
        <Segmented label="Play as" options={SIDES} value={game.side} onChange={game.setSide} />
      </div>

      <div className={styles.layout}>
        <div className={styles.boardFrame}>
          <Board
            key={playerColor}
            position={position}
            orientation={game.flipped ? engineColor : playerColor}
            selected={game.selected}
            targets={game.targets}
            lastMove={game.lastMove}
            check={check}
            onSquare={game.clickSquare}
          />
          {game.promotion && (
            <PromotionPicker color={playerColor} onPick={game.promote} onCancel={game.cancelPromotion} />
          )}
        </div>

        <div className={styles.panel}>
          <p className={styles.status} aria-live="polite" data-tone={outcome ?? (check ? 'check' : undefined)}>
            {getMessage(game, outcome)}
          </p>
          {game.sideChangePending && <p className={styles.note}>Your new side applies from the next game.</p>}
          <Captured label="Engine" by={engineColor} plies={plies} position={position} />
          <MoveList plies={plies} />
          <Captured label="You" by={playerColor} plies={plies} position={position} />
          <div className={styles.controls}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={game.undo} disabled={!game.canUndo}>
              <Undo2 size={14} aria-hidden="true" /> Undo
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={game.flip}>
              <FlipVertical2 size={14} aria-hidden="true" /> Flip
            </button>
            <button type="button" className={`btn btn-sm ${outcome ? 'btn-primary' : 'btn-ghost'}`} onClick={game.newGame}>
              <RotateCcw size={14} aria-hidden="true" /> New game
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
