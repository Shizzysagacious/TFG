import { useEffect, useRef, useState } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

export default function BreakoutGame({ onScore, onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width, H = canvas.height;

    const PADDLE_W = 70, PADDLE_H = 12;
    let paddleX = W / 2 - PADDLE_W / 2;
    let ball = { x: W / 2, y: H - 40, dx: 3, dy: -3, r: 7 };
    let sc = 0;
    let running = true;

    // Bricks
    const COLS = 7, ROWS = 5, BW = (W - 20) / COLS, BH = 22;
    const colors = ['#FF7675', '#FD79A8', '#FDCB6E', '#00B894', '#74B9FF'];
    let bricks: { x: number; y: number; alive: boolean; color: string }[] = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      bricks.push({ x: 10 + c * BW, y: 40 + r * (BH + 4), alive: true, color: colors[r] });
    }

    function draw() {
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, W, H);

      // Bricks
      bricks.forEach(b => {
        if (!b.alive) return;
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.roundRect(b.x + 2, b.y, BW - 4, BH, 4);
        ctx.fill();
      });
      ctx.shadowBlur = 0;

      // Paddle
      ctx.fillStyle = '#6C5CE7';
      ctx.shadowColor = '#6C5CE7';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(paddleX, H - 28, PADDLE_W, PADDLE_H, 6);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Ball
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#fff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    function tick() {
      if (!running) return;
      ball.x += ball.dx;
      ball.y += ball.dy;

      // Wall bounce
      if (ball.x - ball.r <= 0 || ball.x + ball.r >= W) ball.dx *= -1;
      if (ball.y - ball.r <= 0) ball.dy *= -1;

      // Paddle bounce
      if (ball.y + ball.r >= H - 28 && ball.x >= paddleX && ball.x <= paddleX + PADDLE_W && ball.dy > 0) {
        ball.dy *= -1;
        const hitPos = (ball.x - paddleX) / PADDLE_W - 0.5;
        ball.dx = hitPos * 6;
      }

      // Brick collision
      bricks.forEach(b => {
        if (!b.alive) return;
        if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + BW && ball.y + ball.r > b.y && ball.y - ball.r < b.y + BH) {
          b.alive = false;
          ball.dy *= -1;
          sc += 10;
          setScore(sc);
        }
      });

      // Win check
      if (bricks.every(b => !b.alive)) {
        running = false;
        setGameOver(true);
        onScore(sc);
        return;
      }

      // Fall
      if (ball.y + ball.r > H) {
        running = false;
        setGameOver(true);
        onScore(sc);
        return;
      }

      draw();
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    draw();

    const handleMove = (x: number) => {
      const rect = canvas.getBoundingClientRect();
      paddleX = Math.max(0, Math.min(W - PADDLE_W, (x - rect.left) * (W / rect.width) - PADDLE_W / 2));
    };
    const mouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const touchMove = (e: TouchEvent) => { e.preventDefault(); handleMove(e.touches[0].clientX); };
    canvas.addEventListener('mousemove', mouseMove);
    canvas.addEventListener('touchmove', touchMove, { passive: false });

    return () => {
      running = false;
      canvas.removeEventListener('mousemove', mouseMove);
      canvas.removeEventListener('touchmove', touchMove);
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
          <h2>{score >= 350 ? 'You Win! 🎉' : 'Game Over!'}</h2>
          <p className="game-final-score">{score}</p>
          <button className="btn-primary" onClick={() => window.location.reload()}>Play Again</button>
        </div>
      )}
    </div>
  );
}
