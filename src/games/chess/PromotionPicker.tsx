import { useEffect, useRef } from 'react';
import type { Color, PromotionType } from './engine/types';
import { PIECE_NAMES } from './pieceNames';
import { PieceIcon } from './pieces';
import styles from './Chess.module.css';

const OPTIONS: PromotionType[] = ['q', 'r', 'b', 'n'];

interface PromotionPickerProps {
  color: Color;
  onPick: (piece: PromotionType) => void;
  onCancel: () => void;
}

/** Covers the board until a piece is chosen. Escape or clicking outside takes the pawn move back. */
export function PromotionPicker({ color, onPick, onCancel }: PromotionPickerProps) {
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => firstRef.current?.focus({ preventScroll: true }), []);

  return (
    <div
      className={styles.promotion}
      role="dialog"
      aria-label="Promote pawn to"
      onClick={onCancel}
      onKeyDown={(event) => event.key === 'Escape' && onCancel()}
    >
      <div className={styles.promotionOptions} onClick={(event) => event.stopPropagation()}>
        {OPTIONS.map((type, i) => (
          <button
            key={type}
            ref={i === 0 ? firstRef : undefined}
            type="button"
            aria-label={PIECE_NAMES[type]}
            onClick={() => onPick(type)}
          >
            <PieceIcon piece={`${color}${type}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
