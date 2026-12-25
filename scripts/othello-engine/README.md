# Othello engine

The computer opponent on `/othello` is [Edax](https://github.com/abulmo/edax-reversi) by Richard Delorme, compiled to
WebAssembly. Edax, `engine.c`, `searcher.c` and the files built from them are GPL-3.0-or-later
([licence text](https://github.com/abulmo/edax-reversi/blob/master/LICENSE)).

- `build.sh [work dir]` fetches the pinned Edax commit, applies the one WebAssembly fix, and writes `engine.js`,
  `engine.wasm` and `eval.bin` (gzipped evaluation weights) to `public/othello`.
- `book.py <work dir>` searches white's replies to the openings with native Edax and writes `public/othello/book.bin`.
- `public/othello/worker.js` answers from the book, then searches 3 s per move (up to 10 s from 28 empty squares on,
  where Edax normally solves the rest of the game exactly).
