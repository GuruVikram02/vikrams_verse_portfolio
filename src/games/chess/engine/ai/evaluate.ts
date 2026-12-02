import { colorOf, fileOf, rowOf, typeOf, type Color, type PieceType, type Position, type Square } from '../types';

/** Piece values in centipawns (100 = one pawn). */
export const PIECE_VALUE: Record<PieceType, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

/** Non-pawn material (both sides) below which we treat the game as an endgame. */
const ENDGAME_MATERIAL = 2600;
/** Advantage needed before we actively herd the enemy king to the edge. */
const WINNING_MARGIN = 300;

/** 0 in the middle of the board, 3 on the rim. */
const edgeDistance = (sq: Square) => {
  const dx = Math.abs(fileOf(sq) - 3.5) - 0.5;
  const dy = Math.abs(rowOf(sq) - 3.5) - 0.5;
  return Math.max(dx, dy);
};

/** Positional bonus from White's point of view (row 7 = White's back rank). */
function placement(type: PieceType, sq: Square, endgame: boolean): number {
  const file = fileOf(sq);
  const advance = 7 - rowOf(sq); // 0 on the back rank, 7 on the far rank
  const edge = edgeDistance(sq);

  switch (type) {
    case 'p': {
      const central = file === 3 || file === 4 ? 1 : 0;
      return endgame ? advance * 12 : advance * 4 + central * advance * 6;
    }
    case 'n':
      return 20 - edge * 18;
    case 'b':
      return 12 - edge * 7 - (advance === 0 ? 8 : 0);
    case 'r':
      return advance === 6 ? 20 : file === 3 || file === 4 ? 6 : 0;
    case 'q':
      return 5 - edge * 3;
    case 'k':
      if (endgame) return 25 - edge * 15;
      // Middlegame: stay home, preferably tucked away on a wing.
      return (advance === 0 ? 20 : -advance * 25) + (file <= 2 || file >= 6 ? 20 : 0);
  }
}

// Precomputed [type][endgame][square] tables, so evaluation is a handful of lookups.
const TYPES: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
const buildTable = (type: PieceType, endgame: boolean) => Array.from({ length: 64 }, (_, sq) => placement(type, sq, endgame));
const TABLES = Object.fromEntries(
  TYPES.map((type) => [type, { middle: buildTable(type, false), end: buildTable(type, true) }]),
) as Record<PieceType, { middle: number[]; end: number[] }>;

/** Static score in centipawns from the point of view of the side to move. */
export function evaluate(pos: Position): number {
  const material: Record<Color, number> = { w: 0, b: 0 };
  const middle: Record<Color, number> = { w: 0, b: 0 };
  const end: Record<Color, number> = { w: 0, b: 0 };
  const king: Record<Color, Square> = { w: 0, b: 0 };
  let heavy = 0;

  for (let sq = 0; sq < 64; sq++) {
    const piece = pos.board[sq];
    if (!piece) continue;
    const color = colorOf(piece);
    const type = typeOf(piece);
    const tableSq = color === 'w' ? sq : sq ^ 56; // mirror vertically for Black
    material[color] += PIECE_VALUE[type];
    middle[color] += TABLES[type].middle[tableSq];
    end[color] += TABLES[type].end[tableSq];
    if (type === 'k') king[color] = sq;
    else if (type !== 'p') heavy += PIECE_VALUE[type];
  }

  const endgame = heavy <= ENDGAME_MATERIAL;
  const positional = endgame ? end : middle;
  let score = material.w - material.b + positional.w - positional.b;

  // Winning endgame: push the losing king to the rim and walk our king closer, so the search finds the mate.
  const lead = material.w - material.b;
  if (endgame && Math.abs(lead) >= WINNING_MARGIN) {
    const loser: Color = lead > 0 ? 'b' : 'w';
    const kingGap = Math.abs(fileOf(king.w) - fileOf(king.b)) + Math.abs(rowOf(king.w) - rowOf(king.b));
    score += Math.sign(lead) * (edgeDistance(king[loser]) * 20 + (14 - kingGap) * 5);
  }
  return pos.turn === 'w' ? score : -score;
}
