import { useEffect, useRef, useState } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

export default function SnakeGame({ onScore, onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const SIZE = 20;
    const W = canvas.width / SIZE;
    const H = canvas.height / SIZE;
    let snake = [{ x: Math.floor(W / 2), y: Math.floor(H / 2) }];
    let dir = { x: 1, y: 0 };
    let food = spawnFood();
    let sc = 0;
    let running = true;

    function spawnFood() {
      let f: { x: number; y: number };
      do { f = { x: Math.floor(Math.random() * W), y: Math.floor(Math.random() * H) }; }
      while (snake.some(s => s.x === f.x && s.y === f.y));
      return f;
    }

    function draw() {
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Grid dots
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
        ctx.fillRect(x * SIZE + SIZE / 2 - 1, y * SIZE + SIZE / 2 - 1, 2, 2);
      }
      // Food
      ctx.fillStyle = '#FF7675';
      ctx.shadowColor = '#FF7675';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(food.x * SIZE + SIZE / 2, food.y * SIZE + SIZE / 2, SIZE / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Snake
      snake.forEach((seg, i) => {
        const alpha = 1 - (i / snake.length) * 0.5;
        ctx.fillStyle = i === 0 ? '#00B894' : `rgba(0, 184, 148, ${alpha})`;
        ctx.shadowColor = i === 0 ? '#00B894' : 'transparent';
        ctx.shadowBlur = i === 0 ? 8 : 0;
        ctx.beginPath();
        ctx.roundRect(seg.x * SIZE + 1, seg.y * SIZE + 1, SIZE - 2, SIZE - 2, 4);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
    }

    function tick() {
      if (!running) return;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= W || head.y < 0 || head.y >= H || snake.some(s => s.x === head.x && s.y === head.y)) {
        running = false;
        setGameOver(true);
        onScore(sc);
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        sc += 10;
        setScore(sc);
        food = spawnFood();
      } else {
        snake.pop();
      }
      draw();
    }

    const interval = setInterval(tick, 120);
    draw();

    const handleKey = (e: KeyboardEvent) => {
      e.preventDefault();
      if (e.key === 'ArrowUp' && dir.y !== 1) dir = { x: 0, y: -1 };
      if (e.key === 'ArrowDown' && dir.y !== -1) dir = { x: 0, y: 1 };
      if (e.key === 'ArrowLeft' && dir.x !== 1) dir = { x: -1, y: 0 };
      if (e.key === 'ArrowRight' && dir.x !== -1) dir = { x: 1, y: 0 };
    };
    window.addEventListener('keydown', handleKey);

    // Touch controls
    let touchStart = { x: 0, y: 0 };
    const handleTouchStart = (e: TouchEvent) => {
      touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const handleTouchEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - touchStart.x;
      const dy = e.changedTouches[0].clientY - touchStart.y;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 20 && dir.x !== -1) dir = { x: 1, y: 0 };
        else if (dx < -20 && dir.x !== 1) dir = { x: -1, y: 0 };
      } else {
        if (dy > 20 && dir.y !== -1) dir = { x: 0, y: 1 };
        else if (dy < -20 && dir.y !== 1) dir = { x: 0, y: -1 };
      }
    };
    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchend', handleTouchEnd);

    return () => {
      clearInterval(interval);
      window.removeEventListener('keydown', handleKey);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onScore]);

  return (
    <div className="game-overlay">
      <div className="game-overlay-header">
        <button className="game-back-btn" onClick={onBack}>✕</button>
        <span className="game-score-display">Score: {score}</span>
      </div>
      <canvas ref={canvasRef} width={360} height={560} className="game-canvas" />
      {gameOver && (
        <div className="game-over-overlay">
          <h2>Game Over!</h2>
          <p className="game-final-score">{score}</p>
          <button className="btn-primary" onClick={() => window.location.reload()}>Play Again</button>
        </div>
      )}
    </div>
  );
}
