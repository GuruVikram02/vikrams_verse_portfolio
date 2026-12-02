import { useRef, useState, type KeyboardEvent } from 'react';
import { findKing } from './engine/movegen';
import { fileOf, rowOf, squareName, type Color, type Move, type Position, type Square } from './engine/types';
import { pieceName } from './pieceNames';
import { PieceIcon } from './pieces';
import styles from './Chess.module.css';

interface BoardProps {
  position: Position;
  /** Which colour sits at the bottom. */
  orientation: Color;
  selected: Square | null;
  targets: ReadonlySet<Square>;
  lastMove: Move | null;
  check: boolean;
  onSquare: (square: Square) => void;
}

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** 8×8 grid of buttons with one tab stop: arrow keys move between squares, Enter or Space selects. */
export function Board({ position, orientation, selected, targets, lastMove, check, onSquare }: BoardProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState<Square>(orientation === 'w' ? 52 : 12); // the king's pawn
  const checkedKing = check ? findKing(position.board, position.turn) : null;

  // Display index ↔ square. Rotating the board by 180° is its own inverse.
  const rotate = (i: number) => (orientation === 'w' ? i : 63 - i);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    const x = fileOf(index) + step[0];
    const y = rowOf(index) + step[1];
    if (x < 0 || x > 7 || y < 0 || y > 7) return;
    gridRef.current?.querySelectorAll('button')[y * 8 + x]?.focus(); // onFocus updates the tab stop
  };

  return (
    <div ref={gridRef} className={styles.board} role="group" aria-label="Chess board">
      {Array.from({ length: 64 }, (_, index) => {
        const square = rotate(index);
        const piece = position.board[square];
        const name = squareName(square);
        const isTarget = targets.has(square);
        const label = [name, piece ? pieceName(piece) : 'empty', isTarget && 'legal move'].filter(Boolean).join(', ');

        return (
          <button
            key={square}
            type="button"
            className={styles.square}
            data-square={name}
            data-shade={(fileOf(square) + rowOf(square)) % 2 ? 'dark' : 'light'}
            data-last={lastMove?.from === square || lastMove?.to === square || undefined}
            data-check={checkedKing === square || undefined}
            data-target={isTarget ? (piece ? 'capture' : 'move') : undefined}
            aria-label={label}
            aria-pressed={selected === square}
            tabIndex={focused === square ? 0 : -1}
            onFocus={() => setFocused(square)}
            onClick={() => onSquare(square)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {fileOf(index) === 0 && <span className={styles.rank}>{name[1]}</span>}
            {rowOf(index) === 7 && <span className={styles.file}>{name[0]}</span>}
            {piece && <PieceIcon piece={piece} />}
          </button>
        );
      })}
    </div>
  );
}
