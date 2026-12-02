export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
/** Colour + type, e.g. 'wn' = white knight. Plain strings: cheap to compare and to send to a worker. */
export type Piece = `${Color}${PieceType}`;
export type PromotionType = 'q' | 'r' | 'b' | 'n';

/** 0 = a8, 7 = h8, 56 = a1, 63 = h1 (same order as FEN). */
export type Square = number;

export interface Move {
  from: Square;
  to: Square;
  piece: Piece;
  captured?: Piece;
  promotion?: PromotionType;
  special?: 'castle' | 'enPassant' | 'doublePush';
}

/** Immutable position. `makeMove` returns a new one. */
export interface Position {
  board: readonly (Piece | null)[];
  turn: Color;
  /** Bitmask of CASTLE flags. */
  castling: number;
  /** Square a pawn just skipped, only set when an enemy pawn stands ready to capture there. */
  epSquare: Square | null;
  /** Half-moves since the last capture or pawn move (50-move rule). */
  halfmove: number;
  fullmove: number;
}

export const CASTLE = { wk: 1, wq: 2, bk: 4, bq: 8 } as const;

export const fileOf = (sq: Square) => sq & 7;
/** Row from the top of the board: 0 = 8th rank, 7 = 1st rank. */
export const rowOf = (sq: Square) => sq >> 3;
export const colorOf = (piece: Piece) => piece[0] as Color;
export const typeOf = (piece: Piece) => piece[1] as PieceType;
export const opposite = (color: Color): Color => (color === 'w' ? 'b' : 'w');
export const squareName = (sq: Square) => `${'abcdefgh'[fileOf(sq)]}${8 - rowOf(sq)}`;
export const parseSquare = (name: string): Square => 'abcdefgh'.indexOf(name[0]) + (8 - Number(name[1])) * 8;
