import { useState, useEffect, useRef, useCallback } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

interface Mole { id: number; active: boolean; hit: boolean; }

export default function WhackGame({ onScore, onBack }: Props) {
  const [score, setScore] = useState(0);
  const [moles, setMoles] = useState<Mole[]>(Array.from({ length: 9 }, (_, i) => ({ id: i, active: false, hit: false })));
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameOver, setGameOver] = useState(false);
  const timerRef = useRef<number>();
  const moleTimerRef = useRef<number>();

  const spawnMole = useCallback(() => {
    if (gameOver) return;
    const available = moles.filter(m => !m.active && !m.hit).map(m => m.id);
    if (available.length === 0) return;
    const id = available[Math.floor(Math.random() * available.length)];
    setMoles(prev => prev.map(m => m.id === id ? { ...m, active: true, hit: false } : m));
    setTimeout(() => {
      setMoles(prev => prev.map(m => m.id === id ? { ...m, active: false } : m));
    }, 800 + Math.random() * 600);
  }, [gameOver, moles]);

  useEffect(() => {
    if (gameOver) return;
    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    moleTimerRef.current = window.setInterval(spawnMole, 600);
    return () => {
      clearInterval(timerRef.current);
      clearInterval(moleTimerRef.current);
    };
  }, [gameOver, spawnMole]);

  useEffect(() => {
    if (gameOver) onScore(score);
  }, [gameOver, score, onScore]);

  const whack = (id: number) => {
    const mole = moles.find(m => m.id === id);
    if (!mole?.active || mole.hit || gameOver) return;
    setMoles(prev => prev.map(m => m.id === id ? { ...m, hit: true, active: false } : m));
    setScore(prev => prev + 10);
    setTimeout(() => {
      setMoles(prev => prev.map(m => m.id === id ? { ...m, hit: false } : m));
    }, 300);
  };

  const restart = () => {
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    setMoles(Array.from({ length: 9 }, (_, i) => ({ id: i, active: false, hit: false })));
  };

  return (
    <div className="game-overlay">
      <div className="game-overlay-header">
        <button className="game-back-btn" onClick={onBack}>✕</button>
        <span className="game-score-display">Score: {score} | ⏱ {timeLeft}s</span>
      </div>
      <div className="whack-board">
        {moles.map(mole => (
          <button
            key={mole.id}
            className={`whack-hole ${mole.active ? 'active' : ''} ${mole.hit ? 'hit' : ''}`}
            onClick={() => whack(mole.id)}
          >
            <div className="whack-mole">{mole.active ? '🐹' : mole.hit ? '💥' : ''}</div>
          </button>
        ))}
      </div>
      {gameOver && (
        <div className="game-over-overlay">
          <h2>Time's Up!</h2>
          <p className="game-final-score">{score}</p>
          <button className="btn-primary" onClick={restart}>Play Again</button>
        </div>
      )}
    </div>
  );
}
