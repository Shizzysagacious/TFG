import { useState, useEffect, useCallback } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

const EMOJIS = ['🎮', '🎯', '🚀', '⚡', '🔥', '💎', '🎪', '🌟'];
const PAIRS = [...EMOJIS, ...EMOJIS];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MemoryGame({ onScore, onBack }: Props) {
  const [cards, setCards] = useState(() => shuffle(PAIRS));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (gameOver) return;
    const t = setInterval(() => setTime(prev => prev + 1), 1000);
    return () => clearInterval(t);
  }, [gameOver]);

  const handleFlip = useCallback((i: number) => {
    if (gameOver || flipped.length >= 2 || flipped.includes(i) || matched.includes(i)) return;
    const next = [...flipped, i];
    setFlipped(next);

    if (next.length === 2) {
      setMoves(m => m + 1);
      if (cards[next[0]] === cards[next[1]]) {
        const newMatched = [...matched, next[0], next[1]];
        setMatched(newMatched);
        setFlipped([]);
        if (newMatched.length === cards.length) {
          const score = Math.max(1000 - moves * 10 - time * 2, 100);
          setGameOver(true);
          onScore(score);
        }
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
    }
  }, [flipped, matched, cards, moves, time, gameOver, onScore]);

  const restart = () => {
    setCards(shuffle(PAIRS));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setTime(0);
    setGameOver(false);
  };

  return (
    <div className="game-overlay">
      <div className="game-overlay-header">
        <button className="game-back-btn" onClick={onBack}>✕</button>
        <span className="game-score-display">Moves: {moves} | {time}s</span>
      </div>
      <div className="memory-board">
        {cards.map((emoji, i) => {
          const isFlipped = flipped.includes(i) || matched.includes(i);
          return (
            <button
              key={i}
              className={`memory-card ${isFlipped ? 'flipped' : ''} ${matched.includes(i) ? 'matched' : ''}`}
              onClick={() => handleFlip(i)}
            >
              <span className="memory-card-inner">
                {isFlipped ? emoji : '?'}
              </span>
            </button>
          );
        })}
      </div>
      {gameOver && (
        <div className="game-over-overlay">
          <h2>You Won! 🎉</h2>
          <p className="game-final-score">{Math.max(1000 - moves * 10 - time * 2, 100)}</p>
          <button className="btn-primary" onClick={restart}>Play Again</button>
        </div>
      )}
    </div>
  );
}
