import { CASTLE, parseSquare, squareName, type Color, type Piece, type Position } from './types';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const CASTLE_CHARS: [string, number][] = [
  ['K', CASTLE.wk],
  ['Q', CASTLE.wq],
  ['k', CASTLE.bk],
  ['q', CASTLE.bq],
];

export function parseFen(fen: string): Position {
  const [placement, turn, castling, ep, halfmove = '0', fullmove = '1'] = fen.trim().split(/\s+/);
  const board: (Piece | null)[] = [];
  for (const char of placement.replace(/\//g, '')) {
    if (/\d/.test(char)) board.push(...Array<null>(Number(char)).fill(null));
    else board.push(`${char === char.toUpperCase() ? 'w' : 'b'}${char.toLowerCase()}` as Piece);
  }
  if (board.length !== 64) throw new Error(`Invalid FEN: ${fen}`);

  return {
    board,
    turn: turn as Color,
    castling: CASTLE_CHARS.reduce((mask, [char, flag]) => (castling.includes(char) ? mask | flag : mask), 0),
    epSquare: ep === '-' ? null : parseSquare(ep),
    halfmove: Number(halfmove),
    fullmove: Number(fullmove),
  };
}

export function toFen(pos: Position): string {
  const rows: string[] = [];
  for (let row = 0; row < 8; row++) {
    const cells = pos.board
      .slice(row * 8, row * 8 + 8)
      .map((p) => (p ? (p[0] === 'w' ? p[1].toUpperCase() : p[1]) : '1'))
      .join('');
    rows.push(cells.replace(/1+/g, (run) => String(run.length)));
  }
  const castling = CASTLE_CHARS.filter(([, flag]) => pos.castling & flag).map(([char]) => char).join('') || '-';
  const ep = pos.epSquare === null ? '-' : squareName(pos.epSquare);
  return `${rows.join('/')} ${pos.turn} ${castling} ${ep} ${pos.halfmove} ${pos.fullmove}`;
}

/** Identity of a position for repetition checks: everything in the FEN except the clocks. */
export const positionKey = (pos: Position) => toFen(pos).split(' ').slice(0, 4).join(' ');
