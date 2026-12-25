'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { startEngine, type Engine } from './engine';
import { BLACK, WHITE, count, isOver, legalMoves, opponentOf, play, startBoard, type Board, type Stone } from './rules';
import styles from './Othello.module.css';

type Mode = 'friend' | 'ai';
type Dialog = { title: string; header?: string; text: string };
type Game = { mode: Mode; board: Board; player: Stone; thinking: boolean; failed: boolean; messages: string[] };

/** Shortest time the computer appears to think, so that its answer can be followed. */
const MIN_THINKING_MS = 500;
const QUESTION = 'Do you want to play against a friend or against an Artificial Intelligence?';
const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

const newGame = (mode: Mode): Game => ({ mode, board: startBoard(), player: BLACK, thinking: false, failed: false, messages: [] });

function winnerText({ board, mode }: Game) {
  const black = count(board, BLACK), white = count(board, WHITE);
  if (black > white) return `${mode === 'ai' ? 'Player' : 'Black'} has won with ${black} stones.`;
  if (black < white) return `${mode === 'ai' ? 'AI' : 'White'} has won with ${white} stones.`;
  return 'Draw.';
}

function playerName(mode: Mode, player: Stone) {
  if (mode === 'ai') return player === BLACK ? 'You' : 'Computer';
  return player === BLACK ? 'Black' : 'White';
}

const squareLabel = (square: number, stone: Stone, legal: boolean) =>
  `Row ${(square >> 3) + 1}, column ${(square & 7) + 1}${stone ? `, ${stone === BLACK ? 'black' : 'white'}` : legal ? ', legal move' : ''}`;

export default function Othello() {
  const [game, setGame] = useState<Game | null>(null);
  const [original, setOriginal] = useState(false);
  const [dialogs, setDialogs] = useState<Dialog[]>([]);
  const engine = useRef<Engine | null>(null);
  /** Changes with every new game, so that an answer for an old one is dropped. */
  const round = useRef(0);

  const stopEngine = useCallback(() => {
    round.current++;
    engine.current?.stop();
    engine.current = null;
  }, []);
  useEffect(() => stopEngine, [stopEngine]);

  const over = !!game && isOver(game.board);
  const legal = game && !game.thinking && !game.failed ? legalMoves(game.board, game.player) : [];

  /** Shows a finished turn, with the pop-ups of the original look. */
  function settle(next: Game) {
    setGame(next);
    if (!original) return;
    const popups: Dialog[] = next.messages.map(text => ({ title: 'Message', text }));
    if (isOver(next.board)) popups.push({ title: 'Game has ended.', header: 'Who won?', text: winnerText(next) });
    setDialogs(popups);
  }

  async function computerTurn(current: Game) {
    const { board, messages } = current;
    if (isOver(board)) return settle(current);
    if (!legalMoves(board, WHITE).length) {
      return settle({ ...current, player: BLACK, messages: [...messages, `player ${WHITE} passed.`] });
    }
    setGame({ ...current, thinking: true, failed: false });
    const started = round.current;
    engine.current ??= startEngine();
    try {
      const [square] = await Promise.all([
        engine.current.move(board, WHITE),
        new Promise(resolve => setTimeout(resolve, MIN_THINKING_MS)),
      ]);
      if (started === round.current) settle({ ...current, board: play(board, WHITE, square), player: BLACK });
    } catch {
      if (started !== round.current) return;
      stopEngine();
      setGame({ ...current, failed: true });
    }
  }

  function clicked(square: number) {
    if (!game || over || game.thinking || game.failed || dialogs.length) return;
    const passing = !legal.length;
    if (!passing && !legal.includes(square)) return;
    const next: Game = {
      ...game,
      board: passing ? game.board : play(game.board, game.player, square),
      player: opponentOf(game.player),
      messages: passing ? [`player ${game.player} passed.`] : [],
    };
    if (game.mode === 'ai') void computerTurn(next);
    else settle(next);
  }

  function start(mode: Mode) {
    round.current++;
    if (game?.thinking) stopEngine();
    // Load the engine while the player looks for the first move.
    if (mode === 'ai') engine.current ??= startEngine();
    setDialogs([]);
    setGame(newGame(mode));
  }

  function changeMode() {
    stopEngine();
    setDialogs([]);
    setGame(null);
  }

  const failure = game?.failed && (
    <div className={styles.controls} role="alert">
      <p className={styles.notice}>The AI could not load.</p>
      <button className={cx(styles.btn, styles.primary)} onClick={() => void computerTurn(game)}>Try again</button>
    </div>
  );

  return (
    <div className={cx(styles.othello, original && styles.originalLook)}>
      {original ? (
        <OriginalLook
          game={game} legal={legal} dialog={dialogs[0]}
          onSquare={clicked} onStart={start} onClose={() => setDialogs(dialogs.slice(1))}
        />
      ) : game ? (
        <>
          <div className={styles.scores}>
            {([BLACK, WHITE] as Stone[]).map(player => (
              <div key={player} className={cx(styles.score, !over && game.player === player && styles.turn)}>
                <Disc player={player} />
                <span className={styles.scoreName}>{playerName(game.mode, player)}</span>
                <span className={styles.scoreNum}>{count(game.board, player)}</span>
              </div>
            ))}
          </div>
          <p className={cx(styles.status, over && styles.statusOver)} aria-live="polite">
            {over ? winnerText(game)
              : game.thinking || game.failed ? 'The AI is thinking…'
              : game.mode === 'ai' ? 'Your turn' : `${playerName(game.mode, game.player)}'s turn`}
          </p>
          {game.messages.length > 0 && !game.thinking && <p className={styles.notice}>{game.messages.join(' ')}</p>}
          <div className={styles.board}>
            {game.board.map((stone, square) => {
              const isLegal = legal.includes(square);
              return (
                <button
                  key={square} className={cx(styles.cell, isLegal && styles.legal)} disabled={!isLegal}
                  aria-label={squareLabel(square, stone, isLegal)} onClick={() => clicked(square)}
                >
                  {stone ? <Disc player={stone} /> : isLegal && <span className={styles.hint} />}
                </button>
              );
            })}
          </div>
          {!over && !game.thinking && !game.failed && !legal.length && (
            <div className={styles.controls}>
              <button className={cx(styles.btn, styles.primary)} onClick={() => clicked(-1)}>No legal move: pass</button>
            </div>
          )}
        </>
      ) : (
        <div className={styles.picker}>
          <p className={styles.question}>{QUESTION}</p>
          <button className={styles.btn} onClick={() => start('friend')}>👥 Against a friend</button>
          <button className={cx(styles.btn, styles.primary)} onClick={() => start('ai')}>
            🧠 Against the AI<small className={styles.btnSub}>You will not beat it</small>
          </button>
        </div>
      )}
      {failure}
      <div className={styles.controls}>
        {game && (
          <>
            <button className={cx(styles.btn, over && !original && styles.primary)} onClick={() => start(game.mode)}>
              {over ? 'Play again' : 'New game'}
            </button>
            <button className={styles.btn} onClick={changeMode}>Change mode</button>
          </>
        )}
        <button className={cx(styles.btn, styles.ghost)} onClick={() => { setDialogs([]); setOriginal(!original); }}>
          {original ? 'Switch to modern look' : 'Switch to original look (2022)'}
        </button>
      </div>
    </div>
  );
}

function Disc({ player }: { player: Stone }) {
  return <span className={cx(styles.disc, player === BLACK ? styles.black : styles.white)} />;
}

/** The JavaFX window of Selin's 2022 app: a header, an 8×8 grid of buttons and alert pop-ups. */
function OriginalLook({ game, legal, dialog, onSquare, onStart, onClose }: {
  game: Game | null;
  legal: number[];
  dialog?: Dialog;
  onSquare: (square: number) => void;
  onStart: (mode: Mode) => void;
  onClose: () => void;
}) {
  const board = game?.board ?? startBoard();
  return (
    <div className={styles.javafx}>
      <div className={styles.window} aria-label="Othello, original JavaFX look" aria-busy={game?.thinking}>
        <div className={styles.head}>
          <span className={cx(styles.circle, styles.circleBlack)} />
          <span className={cx(styles.points, styles.pointsBlack)}>{count(board, BLACK)}</span>
          <span className={styles.title}>Othello</span>
          <span className={cx(styles.points, styles.pointsWhite)}>{count(board, WHITE)}</span>
          <span className={cx(styles.circle, styles.circleWhite)} />
        </div>
        <div className={styles.divider} />
        <div className={styles.grid}>
          {board.map((stone, square) => {
            const isLegal = legal.includes(square);
            return (
              // Without a legal move, a click on any empty square passes, as in the JavaFX app.
              <button
                key={square} className={styles.field} aria-label={squareLabel(square, stone, isLegal)}
                onClick={stone ? undefined : () => onSquare(square)}
              >
                {stone ? <span className={cx(styles.stone, stone === BLACK ? styles.stoneBlack : styles.stoneWhite)} />
                  : isLegal && <span className={styles.frame} />}
              </button>
            );
          })}
        </div>
        {!game ? (
          <Alert dialog={{ title: 'Select mode', header: QUESTION, text: 'Choose your option.' }} icon="?">
            <button className={styles.dialogBtn} onClick={() => onStart('friend')}>friend</button>
            <button className={cx(styles.dialogBtn, styles.dialogDefault)} onClick={() => onStart('ai')}>Artificial Intelligence</button>
            <button className={styles.dialogBtn} onClick={() => onStart('friend')}>Cancel</button>
          </Alert>
        ) : dialog && (
          <Alert dialog={dialog} icon="i">
            <button className={cx(styles.dialogBtn, styles.dialogDefault)} onClick={onClose}>OK</button>
          </Alert>
        )}
      </div>
    </div>
  );
}

function Alert({ dialog, icon, children }: { dialog: Dialog; icon: string; children: React.ReactNode }) {
  const badge = <span className={styles.icon} aria-hidden="true">{icon}</span>;
  return (
    <div className={styles.shade}>
      <div className={styles.dialog} role="dialog" aria-label={dialog.title}>
        <div className={styles.dialogBar}><span className={styles.dots} /><span>{dialog.title}</span></div>
        {dialog.header && <div className={styles.dialogHeader}><span>{dialog.header}</span>{badge}</div>}
        <div className={styles.dialogBody}>{!dialog.header && badge}<span>{dialog.text}</span></div>
        <div className={styles.dialogButtons}>{children}</div>
      </div>
    </div>
  );
}
