import type { Board, Stone } from './rules';

export type Engine = {
  /** Best square for `player`, who must have a legal move. */
  move: (board: Board, player: Stone) => Promise<number>;
  stop: () => void;
};

/** Edax in a web worker (see scripts/othello-engine), so that thinking never blocks the page. */
export function startEngine(): Engine {
  const worker = new Worker('/othello/worker.js');
  const waiting = new Map<number, { resolve: (square: number) => void; reject: (error: Error) => void }>();
  let nextId = 0;
  let failure: Error | null = null;

  worker.onmessage = ({ data }: MessageEvent<{ id: number; square?: number; error?: string }>) => {
    const request = waiting.get(data.id);
    waiting.delete(data.id);
    if (data.square === undefined) request?.reject(new Error(data.error));
    else request?.resolve(data.square);
  };
  worker.onerror = event => {
    failure = new Error(event.message || 'The engine did not start');
    waiting.forEach(request => request.reject(failure!));
    waiting.clear();
  };

  return {
    move: (board, player) => new Promise((resolve, reject) => {
      if (failure) return reject(failure);
      const id = nextId++;
      waiting.set(id, { resolve, reject });
      worker.postMessage({ id, board, player });
    }),
    stop: () => worker.terminate(),
  };
}
