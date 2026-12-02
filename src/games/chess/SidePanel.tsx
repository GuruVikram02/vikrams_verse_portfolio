import { useEffect, useRef } from 'react';
import { PIECE_VALUE } from './engine/ai/evaluate';
import { colorOf, opposite, typeOf, type Color, type Piece, type Position } from './engine/types';
import { PieceIcon } from './pieces';
import type { Ply } from './useChess';
import styles from './Chess.module.css';

function material(position: Position, color: Color): number {
  return position.board.reduce((sum, p) => (p && colorOf(p) === color ? sum + PIECE_VALUE[typeOf(p)] : sum), 0);
}

interface CapturedProps {
  label: string;
  by: Color;
  plies: Ply[];
  position: Position;
}

/** Pieces a side has taken, most valuable first, with its material lead in pawns. */
export function Captured({ label, by, plies, position }: CapturedProps) {
  const taken = plies
    .flatMap(({ move }): Piece[] => (move.captured && colorOf(move.piece) === by ? [move.captured] : []))
    .sort((a, b) => PIECE_VALUE[typeOf(b)] - PIECE_VALUE[typeOf(a)]);
  const lead = Math.round((material(position, by) - material(position, opposite(by))) / 100);

  return (
    <div className={styles.captured}>
      <span className={styles.capturedLabel}>{label}</span>
      <ul aria-label={`Captured by ${label}`}>
        {taken.map((piece, i) => (
          <li key={i}>
            <PieceIcon piece={piece} labelled />
          </li>
        ))}
      </ul>
      {lead > 0 && <span className={styles.lead}>+{lead}</span>}
    </div>
  );
}

export function MoveList({ plies }: { plies: Ply[] }) {
  const listRef = useRef<HTMLOListElement>(null);

  // Scroll the list itself, never the page.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [plies.length]);

  const rows = Array.from({ length: Math.ceil(plies.length / 2) }, (_, i) => plies.slice(i * 2, i * 2 + 2));

  return (
    <ol ref={listRef} className={styles.moves} aria-label="Moves" tabIndex={0}>
      {rows.length === 0 && <li className={styles.noMoves}>Moves appear here</li>}
      {rows.map(([white, black], i) => (
        <li key={i} className={styles.moveRow}>
          <span className={styles.moveNumber}>{i + 1}.</span>
          <span>{white.san}</span>
          <span>{black?.san}</span>
        </li>
      ))}
    </ol>
  );
}
