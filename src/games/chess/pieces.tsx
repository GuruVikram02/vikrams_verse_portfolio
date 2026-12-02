import type { ReactNode } from 'react';
import { pieceColorName, PIECE_NAMES } from './pieceNames';
import { colorOf, typeOf, type Piece, type PieceType } from './engine/types';
import styles from './Chess.module.css';

/** Original piece artwork on a 48×48 grid. Colours come from CSS, so both sides share one drawing. */
const SHAPES: Record<PieceType, ReactNode> = {
  // Probe
  p: (
    <>
      <path d="M20 21h8l4 16H16z" />
      <circle cx="24" cy="16" r="6.5" />
    </>
  ),
  // Station tower
  r: (
    <>
      <path d="M12 9h6v4h3V9h6v4h3V9h6v9l-4 4v11l2 4H14l2-4V22l-4-4z" />
      <path className={styles.detail} d="M17 22h14M24 27v5" />
    </>
  ),
  // Star steed
  n: (
    <>
      <path d="M16 37c0-8 8-9 8-16l-7 4-4-1-2-4 8-9 1-5 5 4c9 1 13 9 12 27z" />
      <path className={styles.detail} d="M28 14c4 3 5 8 5 14" />
      <circle className={styles.dot} cx="20" cy="16" r="1.6" />
    </>
  ),
  // Rocket mitre
  b: (
    <>
      <path d="M24 9c6 4 9 9 9 14 0 4-2 7-5 9l2 5H18l2-5c-3-2-5-5-5-9 0-5 3-10 9-14z" />
      <circle cx="24" cy="7.5" r="3" />
      <path className={styles.detail} d="M27.5 16 23 23M19 32h10" />
    </>
  ),
  // Orbit crown
  q: (
    <>
      <path d="m10 16 7 8 1-12 6 11 6-11 1 12 7-8-4 17 1 4H13l1-4z" />
      <circle cx="10" cy="14" r="2.6" />
      <circle cx="18" cy="10" r="2.6" />
      <circle cx="30" cy="10" r="2.6" />
      <circle cx="38" cy="14" r="2.6" />
      <path className={styles.detail} d="M15 32h18" />
    </>
  ),
  // Guiding star
  k: (
    <>
      <path d="M24 17c3-5 14-4 14 4 0 5-4 7-5 12l1 4H14l1-4c-1-5-5-7-5-12 0-8 11-9 14-4z" />
      <path d="m24 3 1.8 4.2L30 9l-4.2 1.8L24 15l-1.8-4.2L18 9l4.2-1.8z" />
      <path className={styles.detail} d="M24 18v10M15 32h18" />
    </>
  ),
};

interface PieceIconProps {
  piece: Piece;
  /** Set when the piece isn't already described by surrounding text. */
  labelled?: boolean;
}

export function PieceIcon({ piece, labelled = false }: PieceIconProps) {
  const a11y = labelled
    ? { role: 'img', 'aria-label': `${pieceColorName(piece)} ${PIECE_NAMES[typeOf(piece)]}` }
    : { 'aria-hidden': true };
  return (
    <svg viewBox="0 0 48 48" className={styles.piece} data-color={colorOf(piece)} {...a11y}>
      {SHAPES[typeOf(piece)]}
      <rect x="11" y="37" width="26" height="6" rx="2.5" />
    </svg>
  );
}
