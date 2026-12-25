/*
 * Entry points to the Edax search for the web page and the book builder.
 * Compiled as one file with the Edax sources, so this file is GPL-3.0-or-later as well.
 */
#include <time.h>
#ifdef __wasm_simd128__
#include <nmmintrin.h>
#endif
#include "options.c"
#include "util.c"
#include "stats.c"
#include "bit.c"
#include "crc32c.c"
#include "flip.c"
#include "board.c"
#include "move.c"
#include "eval.c"
#include "hash.c"
#include "ybwc.c"
#include "search.c"
#include "endgame.c"
#include "midgame.c"
#include "root.c"

#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#else
#define EMSCRIPTEN_KEEPALIVE
#endif

Log engine_log, xboard_log;
void version(void) {}
void usage(void) {}

static alignas(64) Search engine;

EMSCRIPTEN_KEEPALIVE void engine_init(const char *eval_file, int hash_bits, int n_tasks)
{
	options.verbosity = 0;
	options.hash_table_size = hash_bits;
	options.n_task = n_tasks;
	edge_stability_init();
	statistics_init();
	eval_open(eval_file);
	search_init(&engine);
	engine.options.verbosity = 0;
}

/**
 * Best move for `player` (bit = row * 8 + column). ms limits the time and level the depth
 * (0 = no limit). The hash table is kept between calls, so each move builds on the previous search.
 * Returns the square, or -1 without a legal move.
 */
EMSCRIPTEN_KEEPALIVE int engine_search(uint64_t player, uint64_t opponent, int ms, int level)
{
	Board board = { player, opponent };
	const int n_empties = board_count_empties(&board);
	if (!can_move(player, opponent)) return -1;
	search_set_board(&engine, &board, BLACK);
	if (level > 0) search_set_level(&engine, level, n_empties);
	else { engine.options.depth = n_empties; engine.options.selectivity = NO_SELECTIVITY; }
	if (ms > 0) search_set_move_time(&engine, ms);
	else { engine.options.time_per_move = false; engine.options.time = TIME_MAX; }
	if (engine.movelist.n_moves == 1) return movelist_first(&engine.movelist)->x;
	search_run(&engine);
	return engine.result->move;
}

EMSCRIPTEN_KEEPALIVE int engine_score(void) { return engine.result->score; }
EMSCRIPTEN_KEEPALIVE int engine_depth(void) { return engine.result->depth; }
EMSCRIPTEN_KEEPALIVE int engine_selectivity(void) { return engine.result->selectivity; }
EMSCRIPTEN_KEEPALIVE double engine_nodes(void) { return (double) engine.result->n_nodes; }
EMSCRIPTEN_KEEPALIVE void engine_clear(void) { search_cleanup(&engine); }
