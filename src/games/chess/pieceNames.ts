import { colorOf, typeOf, type Piece, type PieceType } from './engine/types';

export const PIECE_NAMES: Record<PieceType, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

export const pieceColorName = (piece: Piece) => (colorOf(piece) === 'w' ? 'white' : 'black');
export const pieceName = (piece: Piece) => `${pieceColorName(piece)} ${PIECE_NAMES[typeOf(piece)]}`;
