export type Stone = 0 | 1 | 2;
export type Board = Stone[];

export const BLACK = 1;
export const WHITE = 2;

const DIRECTIONS = [[1, 0], [-1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, 1], [1, -1]];

export const opponentOf = (player: Stone): Stone => (player === BLACK ? WHITE : BLACK);

/** Squares are row * 8 + column. */
export function startBoard(): Board {
  const board: Board = Array(64).fill(0);
  board[28] = board[35] = BLACK;
  board[27] = board[36] = WHITE;
  return board;
}

/** Stones that turn over when `player` plays on `square`; empty when the move is illegal. */
export function flips(board: Board, player: Stone, square: number): number[] {
  if (board[square]) return [];
  const opponent = opponentOf(player);
  const flipped: number[] = [];
  for (const [dr, dc] of DIRECTIONS) {
    const line: number[] = [];
    let r = (square >> 3) + dr, c = (square & 7) + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8 && board[r * 8 + c] === opponent) {
      line.push(r * 8 + c);
      r += dr;
      c += dc;
    }
    if (line.length && r >= 0 && r < 8 && c >= 0 && c < 8 && board[r * 8 + c] === player) flipped.push(...line);
  }
  return flipped;
}

export function legalMoves(board: Board, player: Stone): number[] {
  return board.flatMap((_, square) => (flips(board, player, square).length ? [square] : []));
}

export function play(board: Board, player: Stone, square: number): Board {
  const next = board.slice();
  for (const s of [square, ...flips(board, player, square)]) next[s] = player;
  return next;
}

export const count = (board: Board, player: Stone) => board.filter(stone => stone === player).length;

export const isOver = (board: Board) => !legalMoves(board, BLACK).length && !legalMoves(board, WHITE).length;
