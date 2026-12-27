'use client';

/**
 * Retro Arcade — five genuinely playable canvas games in one self-contained
 * client component. No dependencies beyond React; inline styles only.
 *
 * Controls (all games): Arrow keys / WASD to move, Space = action,
 * P = pause, Enter = start / restart. On-screen D-pad + action button
 * are provided for touch devices.
 */

import React, { useEffect, useRef, useState } from 'react';

/* ------------------------------------------------------------------ */
/* Palette & shared styles                                             */
/* ------------------------------------------------------------------ */

const C = {
  cream: '#f4ecd8',
  paper: '#efe3c2',
  olive: '#6b7c3f',
  oliveDark: '#4c5a2a',
  charcoal: '#26261f',
  ink: '#33322a',
  mustard: '#d9a441',
  brick: '#b5462f',
  teal: '#3f7d74',
  screen: '#1d2016',
};

const mono: React.CSSProperties = {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
};

const btnStyle: React.CSSProperties = {
  ...mono,
  background: C.olive,
  color: C.cream,
  border: `2px solid ${C.charcoal}`,
  borderRadius: 8,
  padding: '8px 16px',
  fontSize: 14,
  fontWeight: 700,
  letterSpacing: 1,
  cursor: 'pointer',
  boxShadow: `3px 3px 0 ${C.charcoal}`,
  touchAction: 'manipulation',
  userSelect: 'none',
  WebkitUserSelect: 'none',
};

const smallBtn: React.CSSProperties = {
  ...btnStyle,
  background: C.cream,
  color: C.charcoal,
  padding: '6px 12px',
  fontSize: 12,
};

type Phase = 'ready' | 'playing' | 'paused' | 'over';
type Key = 'left' | 'right' | 'up' | 'down' | 'action' | 'pause' | 'enter';

/** Attach keyboard listeners while the owning game is mounted. */
function useKeyboard(handler: (key: Key, down: boolean) => void): void {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const map = (e: KeyboardEvent): Key | null => {
      switch (e.key) {
        case 'ArrowLeft': case 'a': case 'A': return 'left';
        case 'ArrowRight': case 'd': case 'D': return 'right';
        case 'ArrowUp': case 'w': case 'W': return 'up';
        case 'ArrowDown': case 's': case 'S': return 'down';
        case ' ': case 'Spacebar': return 'action';
        case 'p': case 'P': case 'Escape': return 'pause';
        case 'Enter': return 'enter';
        default: return null;
      }
    };
    const down = (e: KeyboardEvent) => {
      const k = map(e);
      if (!k) return;
      if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault();
      if (e.repeat && (k === 'pause' || k === 'enter')) return;
      ref.current(k, true);
    };
    const up = (e: KeyboardEvent) => {
      const k = map(e);
      if (k) ref.current(k, false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);
}

/* ------------------------------------------------------------------ */
/* Shared shell: header, overlay, pause/restart, touch controls        */
/* ------------------------------------------------------------------ */

function TouchPad(props: {
  onInput: (key: Key, down: boolean) => void;
  actionLabel: string;
}): React.JSX.Element {
  const padBtn: React.CSSProperties = {
    ...btnStyle,
    background: C.charcoal,
    width: 56,
    height: 56,
    padding: 0,
    fontSize: 20,
    borderRadius: 12,
    touchAction: 'none',
  };
  const bind = (key: Key) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      props.onInput(key, true);
    },
    onPointerUp: () => props.onInput(key, false),
    onPointerLeave: () => props.onInput(key, false),
    onPointerCancel: () => props.onInput(key, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: 480,
        margin: '14px auto 0',
        padding: '0 6px',
        gap: 16,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '56px 56px 56px',
          gridTemplateRows: '56px 56px 56px',
          gap: 4,
        }}
      >
        <span />
        <button type="button" aria-label="Up" style={padBtn} {...bind('up')}>▲</button>
        <span />
        <button type="button" aria-label="Left" style={padBtn} {...bind('left')}>◀</button>
        <button type="button" aria-label="Down" style={padBtn} {...bind('down')}>▼</button>
        <button type="button" aria-label="Right" style={padBtn} {...bind('right')}>▶</button>
      </div>
      <button
        type="button"
        aria-label={props.actionLabel}
        style={{
          ...padBtn,
          background: C.brick,
          width: 84,
          height: 84,
          borderRadius: '50%',
          fontSize: 13,
          letterSpacing: 0,
        }}
        {...bind('action')}
      >
        {props.actionLabel}
      </button>
    </div>
  );
}

function Shell(props: {
  title: string;
  score: number;
  extra?: string;
  phase: Phase;
  instructions: string;
  actionLabel: string;
  canvasWidth: number;
  onStart: () => void;
  onRestart?: () => void;
  onPause: () => void;
  onBack: () => void;
  onInput: (key: Key, down: boolean) => void;
  children: React.ReactNode;
}): React.JSX.Element {
  const { phase } = props;
  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '16px 12px 28px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <button type="button" style={smallBtn} onClick={props.onBack}>
          ← ARCADE
        </button>
        <h2
          style={{
            ...mono,
            margin: 0,
            fontSize: 22,
            letterSpacing: 2,
            color: C.charcoal,
            textTransform: 'uppercase',
          }}
        >
          {props.title}
        </h2>
        <div
          style={{
            ...mono,
            background: C.charcoal,
            color: C.mustard,
            borderRadius: 8,
            padding: '6px 12px',
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          SCORE {props.score}
          {props.extra ? <span style={{ color: C.cream }}> · {props.extra}</span> : null}
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          maxWidth: props.canvasWidth,
          margin: '0 auto',
          border: `4px solid ${C.charcoal}`,
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: `6px 6px 0 ${C.olive}`,
          background: C.screen,
          lineHeight: 0,
        }}
      >
        {props.children}
        {phase !== 'playing' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(29,32,22,0.86)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 20,
              lineHeight: 1.5,
              gap: 10,
            }}
          >
            <div
              style={{
                ...mono,
                color: C.mustard,
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: 3,
              }}
            >
              {phase === 'ready' && 'READY?'}
              {phase === 'paused' && 'PAUSED'}
              {phase === 'over' && 'GAME OVER'}
            </div>
            {phase === 'over' && (
              <div style={{ ...mono, color: C.cream, fontSize: 16 }}>
                Final score: {props.score}
              </div>
            )}
            <p
              style={{
                ...mono,
                color: C.cream,
                fontSize: 13,
                margin: 0,
                maxWidth: 340,
              }}
            >
              {props.instructions}
            </p>
            <button type="button" style={{ ...btnStyle, fontSize: 16, padding: '10px 26px' }} onClick={props.onStart}>
              {phase === 'ready' ? '▶ START' : phase === 'paused' ? '▶ RESUME' : '↻ PLAY AGAIN'}
            </button>
            <div style={{ ...mono, color: '#b9b294', fontSize: 11 }}>
              Arrows / WASD · Space · P pause · Enter start
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 10,
          marginTop: 14,
        }}
      >
        <button type="button" style={smallBtn} onClick={props.onPause}>
          {phase === 'paused' ? '▶ RESUME' : '❚❚ PAUSE'}
        </button>
        <button type="button" style={smallBtn} onClick={props.onRestart ?? props.onStart}>
          ↻ RESTART
        </button>
      </div>

      <TouchPad onInput={props.onInput} actionLabel={props.actionLabel} />
    </div>
  );
}

const canvasStyle = (maxWidth: number): React.CSSProperties => ({
  display: 'block',
  width: '100%',
  maxWidth,
  height: 'auto',
  margin: '0 auto',
});

function ctxOf(ref: React.RefObject<HTMLCanvasElement | null>): CanvasRenderingContext2D | null {
  return ref.current ? ref.current.getContext('2d') : null;
}

/* ------------------------------------------------------------------ */
/* 1. SNAKE                                                            */
/* ------------------------------------------------------------------ */

function SnakeGame(props: { onBack: () => void }): React.JSX.Element {
  const GRID = 20;
  const CELL = 20; // canvas 400×400
  type Pt = { x: number; y: number };
  interface S { snake: Pt[]; dir: Pt; pending: Pt; food: Pt; score: number }
  const init = (): S => ({
    snake: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }],
    dir: { x: 1, y: 0 },
    pending: { x: 1, y: 0 },
    food: { x: 15, y: 10 },
    score: 0,
  });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sRef = useRef<S | null>(null);
  if (sRef.current === null) sRef.current = init();
  const s = sRef.current;
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);
  const phaseRef = useRef<Phase>('ready');
  phaseRef.current = phase;

  const placeFood = () => {
    let p: Pt;
    do {
      p = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    } while (s.snake.some((q) => q.x === p.x && q.y === p.y));
    s.food = p;
  };

  const draw = () => {
    const ctx = ctxOf(canvasRef);
    if (!ctx) return;
    ctx.fillStyle = C.screen;
    ctx.fillRect(0, 0, 400, 400);
    ctx.fillStyle = 'rgba(244,236,216,0.05)';
    for (let x = 0; x < GRID; x++)
      for (let y = 0; y < GRID; y++)
        if ((x + y) % 2 === 0) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    // food
    ctx.fillStyle = C.brick;
    ctx.beginPath();
    ctx.arc(s.food.x * CELL + 10, s.food.y * CELL + 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.olive;
    ctx.fillRect(s.food.x * CELL + 9, s.food.y * CELL + 1, 3, 5);
    // snake
    s.snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? C.mustard : C.olive;
      const pad = i === 0 ? 1 : 2;
      ctx.beginPath();
      ctx.roundRect(p.x * CELL + pad, p.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, 5);
      ctx.fill();
    });
    const head = s.snake[0];
    ctx.fillStyle = C.charcoal;
    ctx.beginPath();
    ctx.arc(head.x * CELL + 7 + s.dir.x * 3, head.y * CELL + 7 + s.dir.y * 3, 2, 0, Math.PI * 2);
    ctx.arc(head.x * CELL + 13 + s.dir.x * 3, head.y * CELL + 13 + s.dir.y * 3, 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const step = () => {
    s.dir = s.pending;
    const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };
    const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
    const hitSelf = s.snake.some((p) => p.x === head.x && p.y === head.y);
    if (hitWall || hitSelf) {
      draw();
      setPhase('over');
      return;
    }
    s.snake.unshift(head);
    if (head.x === s.food.x && head.y === s.food.y) {
      s.score += 10;
      setScore(s.score);
      placeFood();
    } else {
      s.snake.pop();
    }
    draw();
  };

  useEffect(() => { draw(); }, []); // initial board behind overlay
  useEffect(() => {
    if (phase !== 'playing') return;
    const speed = Math.max(70, 140 - Math.floor(s.score / 50) * 10);
    const id = window.setInterval(step, speed);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, score]);

  const start = () => {
    Object.assign(s, init());
    setScore(0);
    draw();
    setPhase('playing');
  };
  const pause = () => {
    if (phaseRef.current === 'playing') setPhase('paused');
    else if (phaseRef.current === 'paused') setPhase('playing');
  };
  const input = (key: Key, down: boolean) => {
    if (!down) return;
    if (key === 'pause') return pause();
    if (key === 'enter' || (key === 'action' && phaseRef.current !== 'playing')) {
      if (phaseRef.current === 'paused') setPhase('playing');
      else start();
      return;
    }
    if (phaseRef.current !== 'playing') return;
    const dirs: Partial<Record<Key, Pt>> = {
      left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
      up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
    };
    const d = dirs[key];
    if (d && !(d.x === -s.dir.x && d.y === -s.dir.y)) s.pending = d;
  };
  useKeyboard(input);

  return (
    <Shell
      title="Snake"
      score={score}
      extra={`LENGTH ${s.snake.length}`}
      phase={phase}
      instructions="Eat the apples to grow. Don't bite yourself or hit the walls — you speed up as you score."
      actionLabel="START"
      canvasWidth={400}
      onStart={phase === 'paused' ? () => setPhase('playing') : start}
      onRestart={start}
      onPause={pause}
      onBack={props.onBack}
      onInput={input}
    >
      <canvas ref={canvasRef} width={400} height={400} style={canvasStyle(400)} />
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* 2. TETRIS                                                           */
/* ------------------------------------------------------------------ */

const TETROMINOES: number[][][] = [
  [[1, 1, 1, 1]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  [[1, 1, 0], [0, 1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
];
const TETRIS_COLORS = ['#d9a441', '#b5462f', '#6b7c3f', '#3f7d74', '#8a6db5', '#c97b3f', '#7d9b4a'];

function TetrisGame(props: { onBack: () => void }): React.JSX.Element {
  const COLS = 10;
  const ROWS = 20;
  const CELL = 30; // canvas 300×600
  interface Piece { shape: number[][]; x: number; y: number; color: number }
  interface S { board: number[][]; piece: Piece; next: number; score: number; lines: number }
  const emptyBoard = (): number[][] =>
    Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => 0));
  const makePiece = (kind: number): Piece => ({
    shape: TETROMINOES[kind].map((r) => [...r]),
    x: Math.floor(COLS / 2) - Math.ceil(TETROMINOES[kind][0].length / 2),
    y: 0,
    color: kind + 1,
  });
  const init = (): S => {
    const first = Math.floor(Math.random() * 7);
    return {
      board: emptyBoard(),
      piece: makePiece(first),
      next: Math.floor(Math.random() * 7),
      score: 0,
      lines: 0,
    };
  };
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sRef = useRef<S | null>(null);
  if (sRef.current === null) sRef.current = init();
  const s = sRef.current;
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [, setTick] = useState(0); // re-render so NEXT preview stays fresh
  const phaseRef = useRef<Phase>('ready');
  phaseRef.current = phase;

  const collides = (shape: number[][], px: number, py: number): boolean => {
    for (let y = 0; y < shape.length; y++)
      for (let x = 0; x < shape[y].length; x++) {
        if (!shape[y][x]) continue;
        const bx = px + x;
        const by = py + y;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && s.board[by][bx]) return true;
      }
    return false;
  };

  const drawCell = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(244,236,216,0.35)';
    ctx.fillRect(x * CELL + 4, y * CELL + 4, CELL - 8, 5);
  };

  const draw = () => {
    const ctx = ctxOf(canvasRef);
    if (!ctx) return;
    ctx.fillStyle = C.screen;
    ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);
    ctx.strokeStyle = 'rgba(244,236,216,0.07)';
    ctx.lineWidth = 1;
    for (let x = 1; x < COLS; x++) {
      ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, ROWS * CELL); ctx.stroke();
    }
    for (let y = 1; y < ROWS; y++) {
      ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(COLS * CELL, y * CELL); ctx.stroke();
    }
    s.board.forEach((row, y) =>
      row.forEach((v, x) => { if (v) drawCell(ctx, x, y, TETRIS_COLORS[v - 1]); }),
    );
    // ghost piece
    let gy = s.piece.y;
    while (!collides(s.piece.shape, s.piece.x, gy + 1)) gy++;
    ctx.globalAlpha = 0.25;
    s.piece.shape.forEach((row, y) =>
      row.forEach((v, x) => {
        if (v && gy + y >= 0) drawCell(ctx, s.piece.x + x, gy + y, TETRIS_COLORS[s.piece.color - 1]);
      }),
    );
    ctx.globalAlpha = 1;
    s.piece.shape.forEach((row, y) =>
      row.forEach((v, x) => {
        if (v && s.piece.y + y >= 0)
          drawCell(ctx, s.piece.x + x, s.piece.y + y, TETRIS_COLORS[s.piece.color - 1]);
      }),
    );
  };

  const spawn = () => {
    s.piece = makePiece(s.next);
    s.next = Math.floor(Math.random() * 7);
    if (collides(s.piece.shape, s.piece.x, s.piece.y)) {
      draw();
      setPhase('over');
    }
  };

  const lock = () => {
    s.piece.shape.forEach((row, y) =>
      row.forEach((v, x) => {
        if (v && s.piece.y + y >= 0) s.board[s.piece.y + y][s.piece.x + x] = s.piece.color;
      }),
    );
    let cleared = 0;
    s.board = s.board.filter((row) => {
      if (row.every((v) => v !== 0)) { cleared++; return false; }
      return true;
    });
    while (s.board.length < ROWS) s.board.unshift(Array.from({ length: COLS }, () => 0));
    setTick((t) => t + 1);
    if (cleared > 0) {
      s.score += [0, 100, 300, 500, 800][cleared];
      s.lines += cleared;
      setScore(s.score);
      setLines(s.lines);
    }
    spawn();
  };

  const stepDown = () => {
    if (!collides(s.piece.shape, s.piece.x, s.piece.y + 1)) s.piece.y++;
    else lock();
    draw();
  };

  const move = (dx: number) => {
    if (!collides(s.piece.shape, s.piece.x + dx, s.piece.y)) s.piece.x += dx;
    draw();
  };

  const rotate = () => {
    const shape = s.piece.shape;
    const rotated = shape[0].map((_, i) => shape.map((row) => row[i]).reverse());
    for (const kick of [0, -1, 1, -2, 2]) {
      if (!collides(rotated, s.piece.x + kick, s.piece.y)) {
        s.piece.shape = rotated;
        s.piece.x += kick;
        break;
      }
    }
    draw();
  };

  const hardDrop = () => {
    let dist = 0;
    while (!collides(s.piece.shape, s.piece.x, s.piece.y + 1)) { s.piece.y++; dist++; }
    s.score += dist * 2;
    setScore(s.score);
    lock();
    draw();
  };

  useEffect(() => { draw(); }, []);
  useEffect(() => {
    if (phase !== 'playing') return;
    const level = Math.floor(s.lines / 10);
    const id = window.setInterval(stepDown, Math.max(90, 480 - level * 45));
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, lines]);

  const start = () => {
    Object.assign(s, init());
    setScore(0);
    setLines(0);
    draw();
    setPhase('playing');
  };
  const pause = () => {
    if (phaseRef.current === 'playing') setPhase('paused');
    else if (phaseRef.current === 'paused') setPhase('playing');
  };
  const input = (key: Key, down: boolean) => {
    if (!down) return;
    if (key === 'pause') return pause();
    if (phaseRef.current !== 'playing') {
      if (key === 'enter' || key === 'action') {
        if (phaseRef.current === 'paused') setPhase('playing');
        else start();
      }
      return;
    }
    if (key === 'left') move(-1);
    else if (key === 'right') move(1);
    else if (key === 'down') { stepDown(); s.score += 1; setScore(s.score); }
    else if (key === 'up') rotate();
    else if (key === 'action') hardDrop();
  };
  useKeyboard(input);

  const nextShape = TETROMINOES[s.next];
  return (
    <Shell
      title="Tetris"
      score={score}
      extra={`LINES ${lines}`}
      phase={phase}
      instructions="← → move · ↑ rotate · ↓ soft drop · Space hard drop. Complete lines to clear them — four at once is a Tetris!"
      actionLabel="DROP"
      canvasWidth={300}
      onStart={phase === 'paused' ? () => setPhase('playing') : start}
      onRestart={start}
      onPause={pause}
      onBack={props.onBack}
      onInput={input}
    >
      <canvas ref={canvasRef} width={COLS * CELL} height={ROWS * CELL} style={canvasStyle(300)} />
      <div
        style={{
          ...mono,
          position: 'absolute',
          top: 8,
          right: 8,
          background: 'rgba(38,38,31,0.85)',
          color: C.cream,
          borderRadius: 8,
          padding: '5px 8px',
          fontSize: 10,
          lineHeight: 1.15,
          textAlign: 'center',
        }}
      >
        NEXT
        <div style={{ marginTop: 3 }}>
          {nextShape.map((row, y) => (
            <div key={y} style={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
              {row.map((v, x) => (
                <span
                  key={x}
                  style={{
                    width: 9, height: 9, display: 'inline-block', borderRadius: 2,
                    background: v ? TETRIS_COLORS[s.next] : 'transparent',
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* 3. SPACE INVADERS                                                   */
/* ------------------------------------------------------------------ */

function InvadersGame(props: { onBack: () => void }): React.JSX.Element {
  const W = 480;
  const H = 360;
  interface Bullet { x: number; y: number; vy: number }
  interface Invader { x: number; y: number; alive: boolean; row: number }
  interface S {
    playerX: number; bullets: Bullet[]; enemyBullets: Bullet[];
    invaders: Invader[]; dir: number; speed: number; score: number;
    lives: number; wave: number; cooldown: number; invuln: number;
    held: Set<Key>; stars: { x: number; y: number }[];
  }
  const makeWave = (wave: number): Invader[] => {
    const list: Invader[] = [];
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 8; c++)
        list.push({ x: 60 + c * 48, y: 36 + r * 34 + Math.min(wave - 1, 3) * 8, alive: true, row: r });
    return list;
  };
  const init = (): S => ({
    playerX: W / 2, bullets: [], enemyBullets: [],
    invaders: makeWave(1), dir: 1, speed: 26, score: 0,
    lives: 3, wave: 1, cooldown: 0, invuln: 0, held: new Set<Key>(),
    stars: Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H })),
  });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sRef = useRef<S | null>(null);
  if (sRef.current === null) sRef.current = init();
  const s = sRef.current;
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const phaseRef = useRef<Phase>('ready');
  phaseRef.current = phase;

  const draw = () => {
    const ctx = ctxOf(canvasRef);
    if (!ctx) return;
    ctx.fillStyle = C.screen;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(244,236,216,0.7)';
    s.stars.forEach((st) => ctx.fillRect(st.x, st.y, 2, 2));
    // invaders (pixel critters)
    const colors = [C.brick, C.mustard, C.olive, C.teal, '#8a6db5'];
    s.invaders.forEach((inv) => {
      if (!inv.alive) return;
      ctx.fillStyle = colors[inv.row];
      ctx.fillRect(inv.x - 14, inv.y - 8, 28, 16);
      ctx.fillRect(inv.x - 18, inv.y + 2, 6, 8);
      ctx.fillRect(inv.x + 12, inv.y + 2, 6, 8);
      ctx.fillRect(inv.x - 10, inv.y - 14, 5, 7);
      ctx.fillRect(inv.x + 5, inv.y - 14, 5, 7);
      ctx.fillStyle = C.screen;
      ctx.fillRect(inv.x - 8, inv.y - 3, 5, 5);
      ctx.fillRect(inv.x + 3, inv.y - 3, 5, 5);
    });
    // player ship (blink while invulnerable)
    if (s.invuln <= 0 || Math.floor(s.invuln * 10) % 2 === 0) {
      ctx.fillStyle = C.mustard;
      ctx.beginPath();
      ctx.moveTo(s.playerX, H - 38);
      ctx.lineTo(s.playerX - 18, H - 14);
      ctx.lineTo(s.playerX + 18, H - 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = C.brick;
      ctx.fillRect(s.playerX - 3, H - 46, 6, 10);
      ctx.fillStyle = C.teal;
      ctx.beginPath();
      ctx.arc(s.playerX, H - 22, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = C.cream;
    s.bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 7, 4, 12));
    ctx.fillStyle = C.brick;
    s.enemyBullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 5, 4, 10));
    ctx.fillStyle = C.olive;
    ctx.fillRect(0, H - 8, W, 3);
  };

  const update = (dt: number) => {
    if (s.held.has('left')) s.playerX -= 260 * dt;
    if (s.held.has('right')) s.playerX += 260 * dt;
    s.playerX = Math.max(22, Math.min(W - 22, s.playerX));
    s.cooldown -= dt;
    s.invuln -= dt;
    if (s.held.has('action') && s.cooldown <= 0) {
      s.bullets.push({ x: s.playerX, y: H - 50, vy: -420 });
      s.cooldown = 0.28;
    }
    s.bullets.forEach((b) => { b.y += b.vy * dt; });
    s.enemyBullets.forEach((b) => { b.y += b.vy * dt; });
    s.bullets = s.bullets.filter((b) => b.y > -12);
    s.enemyBullets = s.enemyBullets.filter((b) => b.y < H + 12);

    const alive = s.invaders.filter((i) => i.alive);
    if (alive.length === 0) {
      s.wave++;
      s.score += 250;
      setScore(s.score);
      s.invaders = makeWave(s.wave);
      s.speed = 26 + s.wave * 7;
      s.bullets = [];
      s.enemyBullets = [];
      return;
    }
    // fleet movement: faster as it thins out
    const fleetSpeed = s.speed + (40 - alive.length) * 1.6;
    let hitEdge = false;
    alive.forEach((inv) => {
      inv.x += s.dir * fleetSpeed * dt;
      if (inv.x < 24 || inv.x > W - 24) hitEdge = true;
    });
    if (hitEdge) {
      s.dir *= -1;
      alive.forEach((inv) => {
        inv.x += s.dir * 4;
        inv.y += 14;
      });
    }
    if (alive.some((inv) => inv.y > H - 56)) {
      draw();
      setPhase('over');
      return;
    }
    // enemy fire
    if (Math.random() < dt * (0.9 + s.wave * 0.25)) {
      const shooter = alive[Math.floor(Math.random() * alive.length)];
      s.enemyBullets.push({ x: shooter.x, y: shooter.y + 14, vy: 190 + s.wave * 15 });
    }
    // player bullets vs invaders
    s.bullets = s.bullets.filter((b) => {
      const hit = alive.find(
        (inv) => inv.alive && Math.abs(b.x - inv.x) < 18 && Math.abs(b.y - inv.y) < 14,
      );
      if (hit) {
        hit.alive = false;
        s.score += (5 - hit.row) * 10;
        setScore(s.score);
        return false;
      }
      return true;
    });
    // enemy bullets vs player
    if (s.invuln <= 0) {
      const hit = s.enemyBullets.some(
        (b) => Math.abs(b.x - s.playerX) < 17 && b.y > H - 42 && b.y < H - 8,
      );
      if (hit) {
        s.lives--;
        setLives(s.lives);
        s.enemyBullets = [];
        s.invuln = 2;
        if (s.lives <= 0) {
          draw();
          setPhase('over');
          return;
        }
      }
    }
    draw();
  };

  useEffect(() => { draw(); }, []);
  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let last = performance.now();
    const frame = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      update(dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const start = () => {
    Object.assign(s, init());
    setScore(0);
    setLives(3);
    draw();
    setPhase('playing');
  };
  const pause = () => {
    if (phaseRef.current === 'playing') setPhase('paused');
    else if (phaseRef.current === 'paused') setPhase('playing');
  };
  const input = (key: Key, down: boolean) => {
    if (down && key === 'pause') return pause();
    if (down && phaseRef.current !== 'playing' && (key === 'enter' || key === 'action')) {
      if (phaseRef.current === 'paused') setPhase('playing');
      else start();
      return;
    }
    if (down) s.held.add(key);
    else s.held.delete(key);
  };
  useKeyboard(input);

  return (
    <Shell
      title="Space Invaders"
      score={score}
      extra={`${'♥'.repeat(Math.max(0, lives))} WAVE ${s.wave}`}
      phase={phase}
      instructions="← → move your ship, hold Space to fire. Clear each wave before the fleet lands — it speeds up as it thins!"
      actionLabel="FIRE"
      canvasWidth={W}
      onStart={phase === 'paused' ? () => setPhase('playing') : start}
      onRestart={start}
      onPause={pause}
      onBack={props.onBack}
      onInput={input}
    >
      <canvas ref={canvasRef} width={W} height={H} style={canvasStyle(W)} />
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* 4. TANK BATTLE                                                      */
/* ------------------------------------------------------------------ */

const TANK_MAP = [
  '....................',
  '....................',
  '..##....####....##..',
  '..##....#..#....##..',
  '........#..#........',
  '..####........####..',
  '..#.............#...',
  '..#..##..SS..##..#..',
  '.....##..SS..##.....',
  '....................',
  '....####....####....',
  '....#..........#....',
  '....#..##..##..#....',
  '.......##..##.......',
  '..##..............##',
  '..##...######...##..',
  '.......#....#.......',
  '....................',
  '....................',
  '....................',
];

function TankGame(props: { onBack: () => void }): React.JSX.Element {
  const W = 480;
  const CELL = 24; // 20×20 grid
  const SIZE = 34; // tank bounding box
  type Dir = 0 | 1 | 2 | 3; // up right down left
  const VEC: { x: number; y: number }[] = [
    { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 },
  ];
  interface Tank { x: number; y: number; dir: Dir; cooldown: number; aiTimer: number; alive: boolean }
  interface Bullet { x: number; y: number; dir: Dir; friendly: boolean }
  interface S {
    player: Tank; enemies: Tank[]; bullets: Bullet[];
    walls: string[][]; score: number; lives: number; wave: number;
    toSpawn: number; spawnTimer: number; invuln: number; held: Set<Key>;
  }
  const spawnPoints = [
    { x: 40, y: 40 }, { x: W / 2, y: 40 }, { x: W - 40, y: 40 },
  ];
  const makeEnemy = (i: number): Tank => ({
    x: spawnPoints[i % spawnPoints.length].x,
    y: spawnPoints[i % spawnPoints.length].y,
    dir: 2, cooldown: 1 + Math.random(), aiTimer: 0, alive: true,
  });
  const init = (): S => ({
    player: { x: W / 2, y: W - 44, dir: 0, cooldown: 0, aiTimer: 0, alive: true },
    enemies: [makeEnemy(0), makeEnemy(1), makeEnemy(2)],
    bullets: [],
    walls: TANK_MAP.map((row) => row.split('')),
    score: 0, lives: 3, wave: 1, toSpawn: 3, spawnTimer: 0, invuln: 0,
    held: new Set<Key>(),
  });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sRef = useRef<S | null>(null);
  if (sRef.current === null) sRef.current = init();
  const s = sRef.current;
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const phaseRef = useRef<Phase>('ready');
  phaseRef.current = phase;

  const blocked = (x: number, y: number, self: Tank): boolean => {
    const half = SIZE / 2;
    if (x - half < 0 || y - half < 0 || x + half > W || y + half > W) return true;
    const x0 = Math.floor((x - half) / CELL);
    const x1 = Math.floor((x + half - 1) / CELL);
    const y0 = Math.floor((y - half) / CELL);
    const y1 = Math.floor((y + half - 1) / CELL);
    for (let gy = y0; gy <= y1; gy++)
      for (let gx = x0; gx <= x1; gx++)
        if (s.walls[gy] && s.walls[gy][gx] !== '.') return true;
    const others = [s.player, ...s.enemies].filter((t) => t !== self && t.alive);
    return others.some((t) => Math.abs(t.x - x) < SIZE && Math.abs(t.y - y) < SIZE);
  };

  const tryMove = (tank: Tank, dt: number, speed: number) => {
    const v = VEC[tank.dir];
    const nx = tank.x + v.x * speed * dt;
    const ny = tank.y + v.y * speed * dt;
    if (!blocked(nx, ny, tank)) {
      tank.x = nx;
      tank.y = ny;
      return true;
    }
    // slide along the wall a little to ease cornering
    if (v.x !== 0 && !blocked(nx, tank.y + 6, tank)) tank.y += 40 * dt;
    if (v.x !== 0 && !blocked(nx, tank.y - 6, tank)) tank.y -= 40 * dt;
    if (v.y !== 0 && !blocked(tank.x + 6, ny, tank)) tank.x += 40 * dt;
    if (v.y !== 0 && !blocked(tank.x - 6, ny, tank)) tank.x -= 40 * dt;
    return false;
  };

  const shoot = (tank: Tank, friendly: boolean) => {
    if (tank.cooldown > 0) return;
    const v = VEC[tank.dir];
    s.bullets.push({
      x: tank.x + v.x * (SIZE / 2 + 4),
      y: tank.y + v.y * (SIZE / 2 + 4),
      dir: tank.dir,
      friendly,
    });
    tank.cooldown = friendly ? 0.35 : 0.9 + Math.random() * 0.8;
  };

  const drawTank = (ctx: CanvasRenderingContext2D, t: Tank, body: string, trim: string) => {
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate((t.dir * Math.PI) / 2);
    ctx.fillStyle = C.charcoal;
    ctx.fillRect(-SIZE / 2, -SIZE / 2, 9, SIZE);
    ctx.fillRect(SIZE / 2 - 9, -SIZE / 2, 9, SIZE);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.roundRect(-SIZE / 2 + 6, -SIZE / 2 + 3, SIZE - 12, SIZE - 6, 4);
    ctx.fill();
    ctx.fillStyle = trim;
    ctx.fillRect(-3, -SIZE / 2 - 9, 6, SIZE / 2 + 4); // barrel
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.charcoal;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const draw = () => {
    const ctx = ctxOf(canvasRef);
    if (!ctx) return;
    ctx.fillStyle = '#2a2d20';
    ctx.fillRect(0, 0, W, W);
    ctx.fillStyle = 'rgba(244,236,216,0.04)';
    for (let i = 0; i < 20; i++)
      for (let j = 0; j < 20; j++)
        if ((i + j) % 2 === 0) ctx.fillRect(i * CELL, j * CELL, CELL, CELL);
    s.walls.forEach((row, gy) =>
      row.forEach((cell, gx) => {
        if (cell === '#') {
          ctx.fillStyle = '#a05a38';
          ctx.fillRect(gx * CELL + 1, gy * CELL + 1, CELL - 2, CELL - 2);
          ctx.strokeStyle = 'rgba(38,38,31,0.55)';
          ctx.strokeRect(gx * CELL + 1.5, gy * CELL + 1.5, CELL - 3, CELL - 3);
          ctx.beginPath();
          ctx.moveTo(gx * CELL + 1, gy * CELL + CELL / 2);
          ctx.lineTo(gx * CELL + CELL - 1, gy * CELL + CELL / 2);
          ctx.stroke();
        } else if (cell === 'S') {
          ctx.fillStyle = '#8b8f84';
          ctx.fillRect(gx * CELL + 1, gy * CELL + 1, CELL - 2, CELL - 2);
          ctx.fillStyle = '#c9cdc0';
          ctx.fillRect(gx * CELL + 4, gy * CELL + 4, CELL - 8, 5);
        }
      }),
    );
    s.enemies.forEach((e) => { if (e.alive) drawTank(ctx, e, C.brick, C.mustard); });
    if (s.invuln <= 0 || Math.floor(s.invuln * 10) % 2 === 0)
      drawTank(ctx, s.player, C.olive, C.mustard);
    s.bullets.forEach((b) => {
      ctx.fillStyle = b.friendly ? C.mustard : '#e8e0c8';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const update = (dt: number) => {
    s.player.cooldown -= dt;
    s.invuln -= dt;
    const dirKeys: { key: Key; dir: Dir }[] = [
      { key: 'up', dir: 0 }, { key: 'right', dir: 1 },
      { key: 'down', dir: 2 }, { key: 'left', dir: 3 },
    ];
    const pressed = dirKeys.find((d) => s.held.has(d.key));
    if (pressed) {
      s.player.dir = pressed.dir;
      tryMove(s.player, dt, 150);
    }
    if (s.held.has('action')) shoot(s.player, true);

    // enemy AI: wander, bias toward the player, shoot when roughly aligned
    s.enemies.forEach((e) => {
      if (!e.alive) return;
      e.cooldown -= dt;
      e.aiTimer -= dt;
      const moved = tryMove(e, dt, 82 + s.wave * 6);
      if (!moved || e.aiTimer <= 0) {
        e.aiTimer = 0.8 + Math.random() * 1.6;
        if (Math.random() < 0.55) {
          const dx = s.player.x - e.x;
          const dy = s.player.y - e.y;
          e.dir = (Math.abs(dx) > Math.abs(dy)
            ? dx > 0 ? 1 : 3
            : dy > 0 ? 2 : 0) as Dir;
        } else {
          e.dir = Math.floor(Math.random() * 4) as Dir;
        }
      }
      const aligned =
        (Math.abs(e.x - s.player.x) < 20 && Math.sign(s.player.y - e.y) === VEC[e.dir].y) ||
        (Math.abs(e.y - s.player.y) < 20 && Math.sign(s.player.x - e.x) === VEC[e.dir].x);
      if (aligned || Math.random() < dt * 0.25) shoot(e, false);
    });

    // bullets
    const speed = 330;
    s.bullets = s.bullets.filter((b) => {
      const v = VEC[b.dir];
      b.x += v.x * speed * dt;
      b.y += v.y * speed * dt;
      if (b.x < 0 || b.y < 0 || b.x > W || b.y > W) return false;
      const gx = Math.floor(b.x / CELL);
      const gy = Math.floor(b.y / CELL);
      const cell = s.walls[gy] ? s.walls[gy][gx] : '.';
      if (cell === '#') { s.walls[gy][gx] = '.'; return false; }
      if (cell === 'S') return false;
      if (b.friendly) {
        const hit = s.enemies.find(
          (e) => e.alive && Math.abs(e.x - b.x) < SIZE / 2 && Math.abs(e.y - b.y) < SIZE / 2,
        );
        if (hit) {
          hit.alive = false;
          s.score += 100;
          setScore(s.score);
          return false;
        }
      } else if (
        s.invuln <= 0 &&
        Math.abs(s.player.x - b.x) < SIZE / 2 &&
        Math.abs(s.player.y - b.y) < SIZE / 2
      ) {
        s.lives--;
        setLives(s.lives);
        s.invuln = 2;
        s.player.x = W / 2;
        s.player.y = W - 44;
        s.player.dir = 0;
        if (s.lives <= 0) setPhase('over');
        return false;
      }
      return true;
    });

    // respawn / next wave
    s.enemies = s.enemies.filter((e) => e.alive);
    if (s.toSpawn > 0 && s.enemies.length < 3) {
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0) {
        s.enemies.push(makeEnemy(Math.floor(Math.random() * 3)));
        s.toSpawn--;
        s.spawnTimer = 1.2;
      }
    } else if (s.toSpawn === 0 && s.enemies.length === 0 && phaseRef.current === 'playing') {
      s.wave++;
      s.toSpawn = 3 + s.wave;
      s.score += 250;
      setScore(s.score);
      s.walls = TANK_MAP.map((row) => row.split(''));
      s.enemies = [makeEnemy(0), makeEnemy(1), makeEnemy(2)];
      s.toSpawn -= 3;
    }
    draw();
  };

  useEffect(() => { draw(); }, []);
  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let last = performance.now();
    const frame = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      update(dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const start = () => {
    Object.assign(s, init());
    setScore(0);
    setLives(3);
    draw();
    setPhase('playing');
  };
  const pause = () => {
    if (phaseRef.current === 'playing') setPhase('paused');
    else if (phaseRef.current === 'paused') setPhase('playing');
  };
  const input = (key: Key, down: boolean) => {
    if (down && key === 'pause') return pause();
    if (down && phaseRef.current !== 'playing' && (key === 'enter' || key === 'action')) {
      if (phaseRef.current === 'paused') setPhase('playing');
      else start();
      return;
    }
    if (down) s.held.add(key);
    else s.held.delete(key);
  };
  useKeyboard(input);

  return (
    <Shell
      title="Tank Battle"
      score={score}
      extra={`${'♥'.repeat(Math.max(0, lives))} WAVE ${s.wave}`}
      phase={phase}
      instructions="Drive with arrows / WASD, hold Space to fire. Brick walls crumble, steel doesn't. Clear every enemy tank to advance."
      actionLabel="FIRE"
      canvasWidth={W}
      onStart={phase === 'paused' ? () => setPhase('playing') : start}
      onRestart={start}
      onPause={pause}
      onBack={props.onBack}
      onInput={input}
    >
      <canvas ref={canvasRef} width={W} height={W} style={canvasStyle(W)} />
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* 5. MAZE CHASE (pac-style)                                           */
/* ------------------------------------------------------------------ */

const MAZE_MAP = [
  '###############',
  '#o....#.#....o#',
  '#.##..#.#..##.#',
  '#.............#',
  '#.##.#####.##.#',
  '#....#...#....#',
  '####.#...#.####',
  '#.............#',
  '####.#...#.####',
  '#....#...#....#',
  '#.##.#####.##.#',
  '#.............#',
  '#.##..#.#..##.#',
  '#o....#.#....o#',
  '###############',
];

function MazeGame(props: { onBack: () => void }): React.JSX.Element {
  const COLS = 15;
  const ROWS = 15;
  const CELL = 30; // canvas 450×450
  const W = COLS * CELL;
  type DirName = 'left' | 'right' | 'up' | 'down';
  const VEC: Record<DirName, { x: number; y: number }> = {
    left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
    up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  };
  const OPPOSITE: Record<DirName, DirName> = {
    left: 'right', right: 'left', up: 'down', down: 'up',
  };
  interface Ghost {
    x: number; y: number; dir: DirName; color: string;
    home: { x: number; y: number }; scatter: { x: number; y: number };
  }
  interface S {
    px: number; py: number; dir: DirName; want: DirName;
    ghosts: Ghost[]; dots: Set<string>; pellets: Set<string>;
    score: number; lives: number; level: number; fright: number; time: number;
  }
  const center = (gx: number, gy: number) => ({
    x: gx * CELL + CELL / 2,
    y: gy * CELL + CELL / 2,
  });
  const freshDots = () => {
    const dots = new Set<string>();
    const pellets = new Set<string>();
    MAZE_MAP.forEach((row, gy) =>
      row.split('').forEach((cell, gx) => {
        if (cell === '.') dots.add(`${gx},${gy}`);
        if (cell === 'o') pellets.add(`${gx},${gy}`);
      }),
    );
    dots.delete('7,7'); // player start
    return { dots, pellets };
  };
  const makeGhosts = (): Ghost[] => {
    const defs = [
      { gx: 1, gy: 1, color: '#b5462f', scatter: { x: 1, y: 1 } },
      { gx: 13, gy: 1, color: '#d98cb3', scatter: { x: 13, y: 1 } },
      { gx: 1, gy: 13, color: '#3f7d74', scatter: { x: 1, y: 13 } },
      { gx: 13, gy: 13, color: '#d9a441', scatter: { x: 13, y: 13 } },
    ];
    return defs.map((d) => {
      const c = center(d.gx, d.gy);
      return {
        x: c.x, y: c.y, dir: 'right' as DirName, color: d.color,
        home: { x: d.gx, y: d.gy }, scatter: d.scatter,
      };
    });
  };
  const init = (): S => {
    const { dots, pellets } = freshDots();
    const c = center(7, 7);
    return {
      px: c.x, py: c.y, dir: 'left', want: 'left',
      ghosts: makeGhosts(), dots, pellets,
      score: 0, lives: 3, level: 1, fright: 0, time: 0,
    };
  };
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sRef = useRef<S | null>(null);
  if (sRef.current === null) sRef.current = init();
  const s = sRef.current;
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const phaseRef = useRef<Phase>('ready');
  phaseRef.current = phase;

  const isWall = (gx: number, gy: number): boolean =>
    gy < 0 || gy >= ROWS || gx < 0 || gx >= COLS || MAZE_MAP[gy][gx] === '#';

  /**
   * Move an entity along the grid. `onCenter` fires each time the entity
   * reaches a tile centre (where turns happen); return false to stop there
   * (e.g. facing a wall). Crossing is computed exactly, so no tunnelling
   * into walls and no snapping stall.
   */
  const moveEntity = (
    e: { x: number; y: number; dir: DirName },
    speed: number,
    dt: number,
    onCenter: (e: { x: number; y: number; dir: DirName }) => boolean,
  ): void => {
    let remaining = speed * dt;
    let justProcessed = false; // centre under us was already handled this step
    for (let guard = 0; guard < 4 && remaining > 0; guard++) {
      const gx = Math.floor(e.x / CELL);
      const gy = Math.floor(e.y / CELL);
      const c = center(gx, gy);
      const v = VEC[e.dir];
      // Signed distance to this tile's centre along the direction of travel.
      const dist = v.x !== 0 ? (c.x - e.x) * v.x : (c.y - e.y) * v.y;
      const toCenter =
        Math.abs(dist) <= 0.001 && justProcessed
          ? CELL // already decided here; head for the next centre
          : dist >= -0.001
            ? Math.max(0, dist)
            : CELL + dist; // centre already passed; next one is ahead
      if (toCenter > remaining) {
        e.x += v.x * remaining;
        e.y += v.y * remaining;
        remaining = 0;
        break;
      }
      // Land exactly on that centre and snap both axes to the grid.
      e.x += v.x * toCenter;
      e.y += v.y * toCenter;
      const nc = center(Math.floor(e.x / CELL), Math.floor(e.y / CELL));
      e.x = nc.x;
      e.y = nc.y;
      remaining -= toCenter;
      justProcessed = true;
      if (!onCenter(e)) break;
      if (remaining <= 0.001) break;
    }
  };

  const resetPositions = () => {
    const c = center(7, 7);
    s.px = c.x;
    s.py = c.y;
    s.dir = 'left';
    s.want = 'left';
    s.ghosts = makeGhosts();
    s.fright = 0;
  };

  const draw = () => {
    const ctx = ctxOf(canvasRef);
    if (!ctx) return;
    ctx.fillStyle = C.screen;
    ctx.fillRect(0, 0, W, W);
    MAZE_MAP.forEach((row, gy) =>
      row.split('').forEach((cell, gx) => {
        if (cell === '#') {
          ctx.fillStyle = C.oliveDark;
          ctx.beginPath();
          ctx.roundRect(gx * CELL + 2, gy * CELL + 2, CELL - 4, CELL - 4, 6);
          ctx.fill();
          ctx.strokeStyle = C.olive;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }),
    );
    ctx.fillStyle = C.paper;
    s.dots.forEach((key) => {
      const [gx, gy] = key.split(',').map(Number);
      ctx.beginPath();
      ctx.arc(gx * CELL + CELL / 2, gy * CELL + CELL / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    const pulse = 7 + Math.sin(s.time * 6) * 2;
    ctx.fillStyle = C.mustard;
    s.pellets.forEach((key) => {
      const [gx, gy] = key.split(',').map(Number);
      ctx.beginPath();
      ctx.arc(gx * CELL + CELL / 2, gy * CELL + CELL / 2, pulse, 0, Math.PI * 2);
      ctx.fill();
    });
    // ghosts
    s.ghosts.forEach((g) => {
      const frightened = s.fright > 0;
      const flashing = frightened && s.fright < 2 && Math.floor(s.time * 6) % 2 === 0;
      ctx.fillStyle = frightened ? (flashing ? C.cream : '#35508f') : g.color;
      ctx.beginPath();
      ctx.arc(g.x, g.y - 2, 12, Math.PI, 0);
      ctx.lineTo(g.x + 12, g.y + 12);
      for (let i = 0; i < 4; i++) {
        const fx = g.x + 12 - (i + 0.5) * 6;
        ctx.lineTo(fx, g.y + 7);
        ctx.lineTo(fx - 3, g.y + 12);
      }
      ctx.closePath();
      ctx.fill();
      if (frightened) {
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.arc(g.x - 4, g.y - 3, 2.2, 0, Math.PI * 2);
        ctx.arc(g.x + 4, g.y - 3, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const v = VEC[g.dir];
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(g.x - 5 + v.x * 2, g.y - 4 + v.y * 2, 4, 0, Math.PI * 2);
        ctx.arc(g.x + 5 + v.x * 2, g.y - 4 + v.y * 2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.charcoal;
        ctx.beginPath();
        ctx.arc(g.x - 5 + v.x * 4, g.y - 4 + v.y * 4, 2, 0, Math.PI * 2);
        ctx.arc(g.x + 5 + v.x * 4, g.y - 4 + v.y * 4, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    // player (chomping wedge)
    const angle: Record<DirName, number> = {
      right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2,
    };
    const mouth = 0.12 + Math.abs(Math.sin(s.time * 10)) * 0.28;
    ctx.fillStyle = C.mustard;
    ctx.beginPath();
    ctx.moveTo(s.px, s.py);
    ctx.arc(s.px, s.py, 13, angle[s.dir] + mouth * Math.PI, angle[s.dir] + (2 - mouth) * Math.PI);
    ctx.closePath();
    ctx.fill();
  };

  const update = (dt: number) => {
    s.time += dt;
    if (s.fright > 0) s.fright -= dt;
    const playerSpeed = 132;
    const ghostSpeed = (s.fright > 0 ? 62 : 92) + Math.min(30, (s.level - 1) * 8);

    // player: queue turns, apply at tile centres (or instantly reverse)
    if (s.want === OPPOSITE[s.dir]) s.dir = s.want;
    const p = { x: s.px, y: s.py, dir: s.dir };
    moveEntity(p, playerSpeed, dt, (e) => {
      const gx = Math.floor(e.x / CELL);
      const gy = Math.floor(e.y / CELL);
      const w = VEC[s.want];
      if (!isWall(gx + w.x, gy + w.y)) e.dir = s.want;
      const v = VEC[e.dir];
      return !isWall(gx + v.x, gy + v.y); // false = stop against the wall
    });
    s.px = p.x;
    s.py = p.y;
    s.dir = p.dir;

    // eat dots / pellets
    const key = `${Math.floor(s.px / CELL)},${Math.floor(s.py / CELL)}`;
    if (s.dots.delete(key)) { s.score += 10; setScore(s.score); }
    if (s.pellets.delete(key)) {
      s.score += 50;
      setScore(s.score);
      s.fright = 6;
      s.ghosts.forEach((g) => { g.dir = OPPOSITE[g.dir]; });
    }
    if (s.dots.size === 0 && s.pellets.size === 0) {
      s.level++;
      s.score += 500;
      setScore(s.score);
      const fresh = freshDots();
      s.dots = fresh.dots;
      s.pellets = fresh.pellets;
      resetPositions();
      draw();
      return;
    }

    // ghosts
    const scatterPhase = Math.floor(s.time / 12) % 3 === 2; // brief scatter windows
    s.ghosts.forEach((g) => {
      moveEntity(g, ghostSpeed, dt, (e) => {
        const gx = Math.floor(e.x / CELL);
        const gy = Math.floor(e.y / CELL);
        const options = (Object.keys(VEC) as DirName[]).filter((d) => {
          if (d === OPPOSITE[e.dir]) return false;
          const v = VEC[d];
          return !isWall(gx + v.x, gy + v.y);
        });
        if (options.length === 0) {
          e.dir = OPPOSITE[e.dir]; // dead end: turn around
        } else if (s.fright > 0) {
          e.dir = options[Math.floor(Math.random() * options.length)];
        } else {
          const target = scatterPhase
            ? g.scatter
            : { x: Math.floor(s.px / CELL), y: Math.floor(s.py / CELL) };
          let best = options[0];
          let bestDist = Infinity;
          options.forEach((d) => {
            const v = VEC[d];
            const dist = (gx + v.x - target.x) ** 2 + (gy + v.y - target.y) ** 2;
            if (dist < bestDist) { bestDist = dist; best = d; }
          });
          e.dir = best;
        }
        return true;
      });
    });

    // collisions
    for (const g of s.ghosts) {
      if (Math.hypot(g.x - s.px, g.y - s.py) < 22) {
        if (s.fright > 0) {
          s.score += 200;
          setScore(s.score);
          const c = center(g.home.x, g.home.y);
          g.x = c.x;
          g.y = c.y;
        } else {
          s.lives--;
          setLives(s.lives);
          if (s.lives <= 0) {
            draw();
            setPhase('over');
          } else {
            resetPositions();
          }
          break;
        }
      }
    }
    draw();
  };

  useEffect(() => { draw(); }, []);
  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let last = performance.now();
    const frame = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      update(dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const start = () => {
    Object.assign(s, init());
    setScore(0);
    setLives(3);
    draw();
    setPhase('playing');
  };
  const pause = () => {
    if (phaseRef.current === 'playing') setPhase('paused');
    else if (phaseRef.current === 'paused') setPhase('playing');
  };
  const input = (key: Key, down: boolean) => {
    if (!down) return;
    if (key === 'pause') return pause();
    if (phaseRef.current !== 'playing') {
      if (key === 'enter' || key === 'action') {
        if (phaseRef.current === 'paused') setPhase('playing');
        else start();
      }
      return;
    }
    if (key === 'left' || key === 'right' || key === 'up' || key === 'down') s.want = key;
  };
  useKeyboard(input);

  return (
    <Shell
      title="Maze Chase"
      score={score}
      extra={`${'♥'.repeat(Math.max(0, lives))} LV ${s.level} · ${s.dots.size + s.pellets.size} LEFT`}
      phase={phase}
      instructions="Eat every dot. Big pellets turn the ghosts blue — eat them for 200! Clear the maze to level up."
      actionLabel="START"
      canvasWidth={W}
      onStart={phase === 'paused' ? () => setPhase('playing') : start}
      onRestart={start}
      onPause={pause}
      onBack={props.onBack}
      onInput={input}
    >
      <canvas ref={canvasRef} width={W} height={W} style={canvasStyle(W)} />
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Arcade menu                                                         */
/* ------------------------------------------------------------------ */

type GameId = 'snake' | 'tetris' | 'invaders' | 'tank' | 'maze';

const GAMES: { id: GameId; name: string; icon: string; blurb: string; controls: string }[] = [
  { id: 'snake', name: 'Snake', icon: '🐍', blurb: 'Eat apples, grow long, don’t bite yourself.', controls: 'Arrows / WASD' },
  { id: 'tetris', name: 'Tetris', icon: '🧱', blurb: 'Stack the falling blocks and clear lines.', controls: '← → move · ↑ rotate · Space drop' },
  { id: 'invaders', name: 'Space Invaders', icon: '👾', blurb: 'Blast the fleet before it lands.', controls: '← → move · Space fire' },
  { id: 'tank', name: 'Tank Battle', icon: '🛡️', blurb: 'Outgun enemy tanks among crumbling walls.', controls: 'Arrows / WASD · Space fire' },
  { id: 'maze', name: 'Maze Chase', icon: '🟡', blurb: 'Eat every dot, dodge (or devour) the ghosts.', controls: 'Arrows / WASD' },
];

export type ArcadeGameId = GameId;
export default function Arcade({ initial = null }: { initial?: GameId | null } = {}): React.JSX.Element {
  const [selected, setSelected] = useState<GameId | null>(initial);
  const back = () => setSelected(null);
  const [lastInitial, setLastInitial] = useState(initial);
  if (initial !== lastInitial) { setLastInitial(initial); if (initial) setSelected(initial); }

  return (
    <section
      style={{
        background: C.cream,
        border: `3px solid ${C.charcoal}`,
        borderRadius: 18,
        boxShadow: `8px 8px 0 ${C.olive}`,
        padding: '8px 10px 18px',
        maxWidth: 680,
        margin: '0 auto',
        boxSizing: 'border-box',
        width: '100%',
      }}
    >
      {selected === 'snake' && <SnakeGame onBack={back} />}
      {selected === 'tetris' && <TetrisGame onBack={back} />}
      {selected === 'invaders' && <InvadersGame onBack={back} />}
      {selected === 'tank' && <TankGame onBack={back} />}
      {selected === 'maze' && <MazeGame onBack={back} />}

      {selected === null && (
        <div style={{ padding: '18px 14px 8px' }}>
          <div style={{ textAlign: 'center', marginBottom: 6 }}>
            <div style={{ ...mono, color: C.brick, fontSize: 12, letterSpacing: 4, fontWeight: 700 }}>
              ★ INSERT COIN ★
            </div>
            <h2
              style={{
                ...mono,
                margin: '6px 0 4px',
                fontSize: 34,
                letterSpacing: 3,
                color: C.charcoal,
              }}
            >
              RETRO ARCADE
            </h2>
            <p style={{ ...mono, margin: 0, color: C.ink, fontSize: 13 }}>
              Five classics. Keyboard or touch — pick your cabinet.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 14,
              marginTop: 20,
            }}
          >
            {GAMES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelected(g.id)}
                style={{
                  ...mono,
                  textAlign: 'left',
                  background: C.paper,
                  border: `2.5px solid ${C.charcoal}`,
                  borderRadius: 14,
                  boxShadow: `4px 4px 0 ${C.charcoal}`,
                  padding: '16px 16px 14px',
                  cursor: 'pointer',
                  color: C.charcoal,
                  touchAction: 'manipulation',
                }}
              >
                <div style={{ fontSize: 34, lineHeight: 1 }}>{g.icon}</div>
                <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: 1, margin: '10px 0 5px' }}>
                  {g.name.toUpperCase()}
                </div>
                <div style={{ fontSize: 12.5, lineHeight: 1.5, color: C.ink }}>{g.blurb}</div>
                <div
                  style={{
                    marginTop: 10,
                    fontSize: 11,
                    color: C.oliveDark,
                    fontWeight: 700,
                    letterSpacing: 0.5,
                  }}
                >
                  {g.controls}
                </div>
                <div style={{ marginTop: 10, fontSize: 12, fontWeight: 800, color: C.brick }}>
                  ▶ PLAY
                </div>
              </button>
            ))}
          </div>
          <p
            style={{
              ...mono,
              textAlign: 'center',
              color: C.ink,
              fontSize: 11.5,
              margin: '18px 0 4px',
            }}
          >
            Every game: P pauses · Enter starts · on-screen pad works on mobile
          </p>
        </div>
      )}
    </section>
  );
}
