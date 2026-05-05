import { useState, useEffect, useCallback } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

const COLORS = ['#FF7675', '#74B9FF', '#00B894', '#FDCB6E', '#A29BFE', '#FD79A8'];

export default function ColorTapGame({ onScore, onBack }: Props) {
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(20);
  const [gameOver, setGameOver] = useState(false);
  const [flash, setFlash] = useState('');

  const generateRound = useCallback(() => {
    const t = COLORS[Math.floor(Math.random() * COLORS.length)];
    setTarget(t);
    const opts = [t];
    while (opts.length < 4) {
      const c = COLORS[Math.floor(Math.random() * COLORS.length)];
      if (!opts.includes(c)) opts.push(c);
    }
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    setOptions(opts);
  }, []);

  useEffect(() => { generateRound(); }, [generateRound]);

  useEffect(() => {
    if (gameOver) return;
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { setGameOver(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [gameOver]);

  useEffect(() => { if (gameOver) onScore(score); }, [gameOver, score, onScore]);

  const handleTap = (color: string) => {
    if (gameOver) return;
    if (color === target) {
      setScore(prev => prev + 10);
      setFlash('correct');
      setTimeout(() => setFlash(''), 200);
      generateRound();
    } else { setGameOver(true); }
  };

  const restart = () => { setScore(0); setTimeLeft(20); setGameOver(false); generateRound(); };

  return (
    <div className="game-overlay">
      <div className="game-overlay-header">
        <button className="game-back-btn" onClick={onBack}>✕</button>
        <span className="game-score-display">Score: {score} | ⏱ {timeLeft}s</span>
      </div>
      <div className="colortap-container">
        <p style={{ color: 'var(--text-secondary)', marginBottom: 12, fontSize: 14 }}>Tap the matching color!</p>
        <div className={`colortap-target ${flash}`} style={{ background: target, boxShadow: `0 0 30px ${target}66` }} />
        <div className="colortap-options">
          {options.map((c, i) => (
            <button key={i} className="colortap-btn" style={{ background: c, boxShadow: `0 4px 20px ${c}44` }} onClick={() => handleTap(c)} />
          ))}
        </div>
      </div>
      {gameOver && (
        <div className="game-over-overlay">
          <h2>{timeLeft === 0 ? "Time's Up!" : 'Wrong Color!'}</h2>
          <p className="game-final-score">{score}</p>
          <button className="btn-primary" onClick={restart}>Play Again</button>
        </div>
      )}
    </div>
  );
}
