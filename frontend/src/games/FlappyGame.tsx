import { useEffect, useRef, useState } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

export default function FlappyGame({ onScore, onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width, H = canvas.height;

    let bird = { y: H / 2, vel: 0 };
    const GRAVITY = 0.45, JUMP = -7, BIRD_R = 14;
    let pipes: { x: number; gapY: number }[] = [];
    const GAP = 130, PIPE_W = 50, SPEED = 2.5;
    let sc = 0;
    let running = false;
    let dead = false;
    let frame = 0;

    function reset() {
      bird = { y: H / 2, vel: 0 };
      pipes = [];
      sc = 0;
      dead = false;
      frame = 0;
      setScore(0);
      setGameOver(false);
    }

    function flap() {
      if (dead) { reset(); running = true; setStarted(true); return; }
      if (!running) { running = true; setStarted(true); }
      bird.vel = JUMP;
    }

    function draw() {
      // Sky gradient
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#0c1445');
      grad.addColorStop(1, '#1a1a3e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Stars
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      for (let i = 0; i < 30; i++) {
        const sx = (i * 137 + frame * 0.2) % W;
        const sy = (i * 97) % H;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      // Pipes
      pipes.forEach(p => {
        ctx.fillStyle = '#74B9FF';
        ctx.shadowColor = '#74B9FF';
        ctx.shadowBlur = 8;
        // Top pipe
        ctx.fillRect(p.x, 0, PIPE_W, p.gapY - GAP / 2);
        // Bottom pipe
        ctx.fillRect(p.x, p.gapY + GAP / 2, PIPE_W, H - p.gapY - GAP / 2);
        ctx.shadowBlur = 0;
      });

      // Bird
      ctx.fillStyle = '#FDCB6E';
      ctx.shadowColor = '#FDCB6E';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(80, bird.y, BIRD_R, 0, Math.PI * 2);
      ctx.fill();
      // Eye
      ctx.fillStyle = '#0a0a1a';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(86, bird.y - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    function tick() {
      if (!running || dead) { draw(); requestAnimationFrame(tick); return; }
      frame++;
      bird.vel += GRAVITY;
      bird.y += bird.vel;

      // Spawn pipes
      if (frame % 90 === 0) {
        const gapY = 80 + Math.random() * (H - 160);
        pipes.push({ x: W, gapY });
      }

      // Move pipes
      pipes.forEach(p => { p.x -= SPEED; });
      // Score
      pipes.forEach(p => {
        if (Math.floor(p.x + SPEED) >= 80 && Math.floor(p.x) < 80) {
          sc++;
          setScore(sc);
        }
      });
      pipes = pipes.filter(p => p.x + PIPE_W > 0);

      // Collision
      if (bird.y - BIRD_R < 0 || bird.y + BIRD_R > H) { dead = true; setGameOver(true); onScore(sc); }
      pipes.forEach(p => {
        if (80 + BIRD_R > p.x && 80 - BIRD_R < p.x + PIPE_W) {
          if (bird.y - BIRD_R < p.gapY - GAP / 2 || bird.y + BIRD_R > p.gapY + GAP / 2) {
            dead = true;
            setGameOver(true);
            onScore(sc);
          }
        }
      });

      draw();
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    draw();

    const handleKey = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); flap(); } };
    const handleClick = () => flap();
    window.addEventListener('keydown', handleKey);
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); flap(); });

    return () => {
      running = false;
      window.removeEventListener('keydown', handleKey);
      canvas.removeEventListener('click', handleClick);
    };
  }, [onScore]);

  return (
    <div className="game-overlay">
      <div className="game-overlay-header">
        <button className="game-back-btn" onClick={onBack}>✕</button>
        <span className="game-score-display">Score: {score}</span>
      </div>
      <canvas ref={canvasRef} width={360} height={560} className="game-canvas" />
      {!started && !gameOver && (
        <div className="game-over-overlay" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <h2>Tap to Start!</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Tap or press Space to fly</p>
        </div>
      )}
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
