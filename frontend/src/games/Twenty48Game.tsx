import { useState, useEffect, useCallback } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

type Board = number[][];
type Dir = 'up' | 'down' | 'left' | 'right';

function emptyBoard(): Board {
  return Array.from({ length: 4 }, () => Array(4).fill(0));
}

function addRandom(board: Board): Board {
  const empty: [number, number][] = [];
  board.forEach((r, i) => r.forEach((v, j) => { if (v === 0) empty.push([i, j]); }));
  if (empty.length === 0) return board;
  const [ri, rj] = empty[Math.floor(Math.random() * empty.length)];
  const nb = board.map(r => [...r]);
  nb[ri][rj] = Math.random() < 0.9 ? 2 : 4;
  return nb;
}

function slide(row: number[]): { result: number[]; pts: number } {
  const filtered = row.filter(v => v !== 0);
  let pts = 0;
  const merged: number[] = [];
  let i = 0;
  while (i < filtered.length) {
    if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
      merged.push(filtered[i] * 2);
      pts += filtered[i] * 2;
      i += 2;
    } else {
      merged.push(filtered[i]);
      i++;
    }
  }
  while (merged.length < 4) merged.push(0);
  return { result: merged, pts };
}

function move(board: Board, dir: Dir): { board: Board; pts: number; moved: boolean } {
  let pts = 0;
  let nb: Board;
  if (dir === 'left') {
    nb = board.map(row => { const r = slide(row); pts += r.pts; return r.result; });
  } else if (dir === 'right') {
    nb = board.map(row => { const r = slide([...row].reverse()); pts += r.pts; return r.result.reverse(); });
  } else if (dir === 'up') {
    nb = board.map(r => [...r]);
    for (let j = 0; j < 4; j++) {
      const col = [nb[0][j], nb[1][j], nb[2][j], nb[3][j]];
      const r = slide(col); pts += r.pts;
      for (let i = 0; i < 4; i++) nb[i][j] = r.result[i];
    }
  } else {
    nb = board.map(r => [...r]);
    for (let j = 0; j < 4; j++) {
      const col = [nb[3][j], nb[2][j], nb[1][j], nb[0][j]];
      const r = slide(col); pts += r.pts;
      for (let i = 0; i < 4; i++) nb[3 - i][j] = r.result[i];
    }
  }
  const moved = JSON.stringify(nb) !== JSON.stringify(board);
  return { board: nb, pts, moved };
}

function canMove(board: Board): boolean {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    if (board[i][j] === 0) return true;
    if (j < 3 && board[i][j] === board[i][j + 1]) return true;
    if (i < 3 && board[i][j] === board[i + 1][j]) return true;
  }
  return false;
}

const TILE_COLORS: Record<number, string> = {
  0: 'rgba(255,255,255,0.04)', 2: '#636e72', 4: '#6C5CE7',
  8: '#00B894', 16: '#FDCB6E', 32: '#E17055', 64: '#FF7675',
  128: '#74B9FF', 256: '#A29BFE', 512: '#FD79A8', 1024: '#00CEC9', 2048: '#55EFC4',
};

export default function Twenty48Game({ onScore, onBack }: Props) {
  const [board, setBoard] = useState<Board>(() => addRandom(addRandom(emptyBoard())));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const handleMove = useCallback((dir: Dir) => {
    if (gameOver) return;
    const result = move(board, dir);
    if (!result.moved) return;
    const newBoard = addRandom(result.board);
    setBoard(newBoard);
    const newScore = score + result.pts;
    setScore(newScore);
    if (!canMove(newBoard)) { setGameOver(true); onScore(newScore); }
  }, [board, score, gameOver, onScore]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
      if (map[e.key]) { e.preventDefault(); handleMove(map[e.key]); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleMove]);

  // Touch swipe
  useEffect(() => {
    let sx = 0, sy = 0;
    const ts = (e: TouchEvent) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; };
    const te = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? 'right' : 'left');
      else handleMove(dy > 0 ? 'down' : 'up');
    };
    window.addEventListener('touchstart', ts);
    window.addEventListener('touchend', te);
    return () => { window.removeEventListener('touchstart', ts); window.removeEventListener('touchend', te); };
  }, [handleMove]);

  return (
    <div className="game-overlay">
      <div className="game-overlay-header">
        <button className="game-back-btn" onClick={onBack}>✕</button>
        <span className="game-score-display">Score: {score}</span>
      </div>
      <div className="twenty48-board">
        {board.flat().map((val, i) => (
          <div key={i} className="twenty48-tile" style={{
            background: TILE_COLORS[val] || '#55EFC4',
            color: val >= 8 ? '#fff' : '#dfe6e9',
            fontSize: val >= 1024 ? '18px' : val >= 128 ? '22px' : '28px',
            boxShadow: val > 0 ? `0 0 12px ${TILE_COLORS[val] || '#55EFC4'}44` : 'none',
          }}>
            {val > 0 ? val : ''}
          </div>
        ))}
      </div>
      {gameOver && (
        <div className="game-over-overlay">
          <h2>Game Over!</h2>
          <p className="game-final-score">{score}</p>
          <button className="btn-primary" onClick={() => { setBoard(addRandom(addRandom(emptyBoard()))); setScore(0); setGameOver(false); }}>Play Again</button>
        </div>
      )}
    </div>
  );
}
