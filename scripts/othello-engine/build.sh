#!/usr/bin/env bash
# Builds public/othello/{engine.js,engine.wasm,eval.bin} and the native searcher that book.py uses.
# Needs git, gcc and Emscripten (emcc) on the PATH. Usage: build.sh [work directory]
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
out=$here/../../public/othello
work=${1:-$(mktemp -d)}
edax=$work/edax

if [ ! -d "$edax" ]; then
  git clone https://github.com/abulmo/edax-reversi "$edax"
  git -C "$edax" checkout -q 786421f
fi
# `long` has 32 bits in WebAssembly, so the 64-bit count needs the `ll` builtin.
sed -i 's/__builtin_clzl(b)/__builtin_clzll(b)/' "$edax/src/bit.c"

flags=(-std=gnu17 -O3 -ffast-math -DNDEBUG -D_GNU_SOURCE=1 "-I$edax/src" -w)
gcc "${flags[@]}" -march=native "$here/searcher.c" -o "$work/searcher" -lm -lpthread
cp "$edax/bin/data/eval.dat" "$work/eval.dat"

emcc "${flags[@]}" -msse4.2 -msimd128 "$here/engine.c" -o "$out/engine.js" \
  -sMODULARIZE -sEXPORT_NAME=createEdax -sENVIRONMENT=worker -sFORCE_FILESYSTEM \
  -sEXPORTED_RUNTIME_METHODS=ccall,FS -sSTACK_SIZE=4MB -sINITIAL_MEMORY=64MB -sALLOW_MEMORY_GROWTH
gzip -9 -n -c "$work/eval.dat" > "$out/eval.bin"
echo "Built in $out; the searcher is $work/searcher"
