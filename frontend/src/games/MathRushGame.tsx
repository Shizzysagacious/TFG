import { useState, useEffect, useCallback } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

function genProblem() {
  const ops = ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a: number, b: number, answer: number;
  if (op === '+') { a = Math.floor(Math.random() * 50) + 1; b = Math.floor(Math.random() * 50) + 1; answer = a + b; }
  else if (op === '-') { a = Math.floor(Math.random() * 50) + 20; b = Math.floor(Math.random() * a); answer = a - b; }
  else { a = Math.floor(Math.random() * 12) + 1; b = Math.floor(Math.random() * 12) + 1; answer = a * b; }
  // Generate wrong answers
  const choices = [answer];
  while (choices.length < 4) {
    const wrong = answer + Math.floor(Math.random() * 20) - 10;
    if (wrong !== answer && wrong >= 0 && !choices.includes(wrong)) choices.push(wrong);
  }
  for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
  return { question: `${a} ${op} ${b}`, answer, choices };
}

export default function MathRushGame({ onScore, onBack }: Props) {
  const [problem, setProblem] = useState(genProblem);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameOver, setGameOver] = useState(false);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState('');

  useEffect(() => {
    if (gameOver) return;
    const t = setInterval(() => {
      setTimeLeft(prev => { if (prev <= 1) { setGameOver(true); return 0; } return prev - 1; });
    }, 1000);
    return () => clearInterval(t);
  }, [gameOver]);

  useEffect(() => { if (gameOver) onScore(score); }, [gameOver, score, onScore]);

  const handleAnswer = useCallback((val: number) => {
    if (gameOver) return;
    if (val === problem.answer) {
      const bonus = streak >= 3 ? 20 : 10;
      setScore(prev => prev + bonus);
      setStreak(prev => prev + 1);
      setFlash('correct');
    } else {
      setStreak(0);
      setFlash('wrong');
      setTimeLeft(prev => Math.max(0, prev - 3));
    }
    setTimeout(() => setFlash(''), 300);
    setProblem(genProblem());
  }, [gameOver, problem.answer, streak]);

  const restart = () => { setScore(0); setTimeLeft(30); setStreak(0); setGameOver(false); setProblem(genProblem()); };

  return (
    <div className="game-overlay">
      <div className="game-overlay-header">
        <button className="game-back-btn" onClick={onBack}>✕</button>
        <span className="game-score-display">Score: {score} | ⏱ {timeLeft}s</span>
      </div>
      <div className="math-container">
        {streak >= 3 && <div className="math-streak">🔥 {streak} streak!</div>}
        <div className={`math-question ${flash}`}>{problem.question} = ?</div>
        <div className="math-options">
          {problem.choices.map((c, i) => (
            <button key={i} className="math-btn" onClick={() => handleAnswer(c)}>{c}</button>
          ))}
        </div>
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
