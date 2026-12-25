"""Builds public/othello/book.bin: white's best reply to every sensible black opening.

Usage: python3 book.py WORK_DIR [processes] [ms per position] [time limit in s] [score limit]
WORK_DIR is the one build.sh used. Black's replies are followed only while white's lead is at
most the score limit; beyond that the live search wins without help.
"""
import json, os, queue, struct, subprocess, sys, threading, time

FULL=(1<<64)-1; NA=0xfefefefefefefefe; NH=0x7f7f7f7f7f7f7f7f
S=[lambda b:(b<<1)&NA,lambda b:(b>>1)&NH,lambda b:(b<<8)&FULL,lambda b:b>>8,lambda b:(b<<9)&NA,lambda b:(b<<7)&NH&FULL,lambda b:(b>>7)&NA,lambda b:(b>>9)&NH]
def moves(p,o):
    e=~(p|o)&FULL; m=0
    for s in S:
        t=s(p)&o
        for _ in range(5): t|=s(t)&o
        m|=s(t)&e
    return m
def bits(m):
    while m: b=m&-m; yield b.bit_length()-1; m^=b
def play(p,o,x):
    b=1<<x; f=0
    for s in S:
        t=s(b); l=0
        while t&o: l|=t; t=s(t)
        if t&p: f|=l
    assert f; return o^f, p|b|f      # next side to move first
def tr(sq,k):
    r,c=divmod(sq,8)
    if k&1: c=7-c
    if k&2: r=7-r
    if k&4: r,c=c,r
    return r*8+c
T=[[tr(q,k) for q in range(64)] for k in range(8)]
def sym(b,k):
    t=T[k]; r=0
    for q in bits(b): r|=1<<t[q]
    return r
def canon(p,o): return min((sym(p,k),sym(o,k),k) for k in range(8))
START=((1<<28)|(1<<35),(1<<27)|(1<<36))   # black, white


WORK = sys.argv[1]
PROCESSES, MS, TIME_LIMIT, SCORE_LIMIT = [int(a) for a in sys.argv[2:6]] + [20, 10000, 3000, 6][len(sys.argv) - 2:]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/othello/book.bin')


class Searcher:
    def __init__(self):
        self.p = subprocess.Popen(['nice', '-n', '15', './searcher'], cwd=WORK, text=True,
                                  stdin=subprocess.PIPE, stdout=subprocess.PIPE)

    def ask(self, p, o):
        self.p.stdin.write(f'{p:x} {o:x} {MS}\n')
        self.p.stdin.flush()
        while (line := self.p.stdout.readline()).startswith('***'):
            pass
        return list(map(int, line.split()))


def white_positions(p, o):
    """Positions with white to move after each black move, without symmetric duplicates."""
    after = (play(p, o, x) for x in bits(moves(p, o)))
    return {canon(a, b)[:2] for a, b in after if moves(a, b)}


def main():
    start, book, ply = time.time(), {}, 1
    searchers = [Searcher() for _ in range(PROCESSES)]
    level = white_positions(*START)
    while level and time.time() - start < TIME_LIMIT:
        todo = queue.Queue()
        for k in sorted(level):
            todo.put(k)

        def run(searcher):
            while time.time() - start < TIME_LIMIT:
                try:
                    k = todo.get_nowait()
                except queue.Empty:
                    return
                book[k] = searcher.ask(*k)

        threads = [threading.Thread(target=run, args=(s,)) for s in searchers]
        [t.start() for t in threads]
        [t.join() for t in threads]
        done = [k for k in level if k in book]
        print(f'ply {ply}: {len(done)}/{len(level)} positions, white at worst {min(book[k][1] for k in done):+d}', flush=True)
        following = set()
        for k in done:
            if book[k][1] <= SCORE_LIMIT:
                p, o = play(*k, book[k][0])
                following |= white_positions(p, o) if moves(p, o) else set()
        level, ply = following - book.keys(), ply + 2
    with open(os.path.join(WORK, 'book.json'), 'w') as f:
        json.dump([[f'{p:x}', f'{o:x}', *v] for (p, o), v in book.items()], f)
    with open(OUT, 'wb') as f:
        for (p, o), v in sorted(book.items()):
            f.write(struct.pack('<QQB', p, o, v[0]))


if __name__ == '__main__':
    main()
