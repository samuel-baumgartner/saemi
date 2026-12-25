/*
 * Computer opponent. Answers { id, board, player } with { id, square }.
 * Known openings come from book.bin; everything else is searched by Edax (engine.js / engine.wasm).
 * Edax is by Richard Delorme, GPL-3.0-or-later: https://github.com/abulmo/edax-reversi
 * Source of this build: https://github.com/samuel-baumgartner/saemi/tree/main/scripts/othello-engine
 */
importScripts('engine.js');

const THINK_MS = 3000;
/** From this many empty squares on, Edax can search to the end of the game, so it may take longer. */
const SOLVE_EMPTIES = 28;
const SOLVE_MS = 10000;

async function load(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return response;
}

const engineReady = (async () => {
  const [engine, weights] = await Promise.all([
    createEdax(),
    load('eval.bin').then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),
  ]);
  engine.FS.writeFile('/eval.dat', new Uint8Array(weights));
  engine.ccall('engine_init', null, ['string', 'number', 'number'], ['/eval.dat', 21, 1]);
  engine.FS.unlink('/eval.dat');
  return engine;
})();

/** Book: 17-byte records of side to move, opponent (little-endian bitboards) and the best square. */
const bookReady = load('book.bin').then(r => r.arrayBuffer()).then(buffer => {
  const view = new DataView(buffer), book = new Map();
  for (let i = 0; i < buffer.byteLength; i += 17) {
    book.set(`${view.getBigUint64(i, true)},${view.getBigUint64(i + 8, true)}`, view.getUint8(i + 16));
  }
  return book;
});
// Reported by the request that needs them.
engineReady.catch(() => {});
bookReady.catch(() => {});

/** The eight symmetries of the board; k = 0..7. */
function turn(square, k) {
  let r = square >> 3, c = square & 7;
  if (k & 1) c = 7 - c;
  if (k & 2) r = 7 - r;
  if (k & 4) [r, c] = [c, r];
  return r * 8 + c;
}

function bitboard(board, stone, k = 0) {
  let bits = 0n;
  board.forEach((s, square) => { if (s === stone) bits |= 1n << BigInt(turn(square, k)); });
  return bits;
}

async function bestSquare(board, player) {
  const opponent = 3 - player;
  const book = await bookReady;
  for (let k = 0; k < 8; k++) {
    const answer = book.get(`${bitboard(board, player, k)},${bitboard(board, opponent, k)}`);
    if (answer !== undefined) return board.findIndex((_, square) => turn(square, k) === answer);
  }
  const engine = await engineReady;
  const empties = board.filter(s => !s).length;
  return engine._engine_search(bitboard(board, player), bitboard(board, opponent), empties > SOLVE_EMPTIES ? THINK_MS : SOLVE_MS, 0);
}

onmessage = async ({ data: { id, board, player } }) => {
  try {
    postMessage({ id, square: await bestSquare(board, player) });
  } catch (error) {
    postMessage({ id, error: String(error) });
  }
};
