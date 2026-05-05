import { useEffect, useRef, useState } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

export default function DodgeGame({ onScore, onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width, H = canvas.height;
    let playerX = W / 2;
    const PW = 30, PH = 30;
    let obstacles: { x: number; y: number; w: number; speed: number; color: string }[] = [];
    let sc = 0;
    let running = true;
    let frame = 0;
    const colors = ['#FF7675', '#FD79A8', '#FDCB6E', '#E17055', '#74B9FF'];

    function draw() {
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, W, H);
      // Player
      ctx.fillStyle = '#00B894';
      ctx.shadowColor = '#00B894';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.roundRect(playerX - PW / 2, H - 60, PW, PH, 6);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Obstacles
      obstacles.forEach(o => {
        ctx.fillStyle = o.color;
        ctx.shadowColor = o.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.roundRect(o.x, o.y, o.w, 16, 4);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
    }

    function tick() {
      if (!running) return;
      frame++;
      sc = Math.floor(frame / 10);
      setScore(sc);
      // Spawn
      if (frame % 25 === 0) {
        const w = 30 + Math.random() * 60;
        obstacles.push({
          x: Math.random() * (W - w), y: -20, w,
          speed: 2 + Math.random() * 2 + sc * 0.02,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
      // Move
      obstacles.forEach(o => { o.y += o.speed; });
      obstacles = obstacles.filter(o => o.y < H);
      // Collision
      for (const o of obstacles) {
        if (o.y + 16 > H - 60 && o.y < H - 60 + PH && o.x + o.w > playerX - PW / 2 && o.x < playerX + PW / 2) {
          running = false; setGameOver(true); onScore(sc); return;
        }
      }
      draw();
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);

    const handleMove = (x: number) => {
      const rect = canvas.getBoundingClientRect();
      playerX = Math.max(PW / 2, Math.min(W - PW / 2, (x - rect.left) * (W / rect.width)));
    };
    const mm = (e: MouseEvent) => handleMove(e.clientX);
    const tm = (e: TouchEvent) => { e.preventDefault(); handleMove(e.touches[0].clientX); };
    canvas.addEventListener('mousemove', mm);
    canvas.addEventListener('touchmove', tm, { passive: false });

    return () => { running = false; canvas.removeEventListener('mousemove', mm); canvas.removeEventListener('touchmove', tm); };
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
