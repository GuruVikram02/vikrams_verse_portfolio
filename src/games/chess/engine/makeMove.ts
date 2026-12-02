import { CASTLE, colorOf, fileOf, opposite, typeOf, type Move, type Piece, type Position } from './types';

/** Castling rights lost when a move starts or ends on a square (king/rook leaves, or rook is captured). */
const RIGHTS_LOST: Record<number, number> = {
  60: CASTLE.wk | CASTLE.wq,
  63: CASTLE.wk,
  56: CASTLE.wq,
  4: CASTLE.bk | CASTLE.bq,
  7: CASTLE.bk,
  0: CASTLE.bq,
};

/** Applies a (pseudo-)legal move and returns the resulting position. */
export function makeMove(pos: Position, move: Move): Position {
  const { from, to, piece, promotion, special } = move;
  const us = colorOf(piece);
  const them = opposite(us);
  const board = pos.board.slice();

  board[from] = null;
  board[to] = promotion ? (`${us}${promotion}` as Piece) : piece;

  let epSquare: number | null = null;
  if (special === 'castle') {
    const kingside = to > from;
    board[kingside ? to + 1 : to - 2] = null;
    board[kingside ? to - 1 : to + 1] = `${us}r`;
  } else if (special === 'enPassant') {
    board[to + (us === 'w' ? 8 : -8)] = null;
  } else if (special === 'doublePush') {
    const enemyPawn: Piece = `${them}p`;
    const canCapture =
      (fileOf(to) > 0 && board[to - 1] === enemyPawn) || (fileOf(to) < 7 && board[to + 1] === enemyPawn);
    if (canCapture) epSquare = (from + to) / 2;
  }

  return {
    board,
    turn: them,
    castling: pos.castling & ~((RIGHTS_LOST[from] ?? 0) | (RIGHTS_LOST[to] ?? 0)),
    epSquare,
    halfmove: typeOf(piece) === 'p' || move.captured ? 0 : pos.halfmove + 1,
    fullmove: pos.fullmove + (us === 'b' ? 1 : 0),
  };
}
