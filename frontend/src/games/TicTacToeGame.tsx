import { useState, useCallback } from 'react';

interface Props { onScore: (s: number) => void; onBack: () => void; }

type Cell = 'X' | 'O' | null;
type Board = Cell[];

function checkWinner(b: Board): Cell | 'draw' | null {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a, bb, c] of lines) {
    if (b[a] && b[a] === b[bb] && b[a] === b[c]) return b[a];
  }
  if (b.every(c => c !== null)) return 'draw';
  return null;
}

function aiMove(board: Board): number {
  // Try to win
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      const test = [...board]; test[i] = 'O';
      if (checkWinner(test) === 'O') return i;
    }
  }
  // Block player
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      const test = [...board]; test[i] = 'X';
      if (checkWinner(test) === 'X') return i;
    }
  }
  // Center, corners, edges
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter(i => board[i] === null);
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
  const edges = [1, 3, 5, 7].filter(i => board[i] === null);
  return edges[Math.floor(Math.random() * edges.length)];
}

export default function TicTacToeGame({ onScore, onBack }: Props) {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [winner, setWinner] = useState<Cell | 'draw' | null>(null);
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScoreVal, setAiScoreVal] = useState(0);

  const handleClick = useCallback((i: number) => {
    if (board[i] || winner) return;
    const newBoard = [...board];
    newBoard[i] = 'X';
    let result = checkWinner(newBoard);
    if (result) {
      setBoard(newBoard);
      setWinner(result);
      if (result === 'X') { setPlayerScore(p => p + 100); onScore(playerScore + 100); }
      return;
    }
    // AI move
    const ai = aiMove(newBoard);
    if (ai !== undefined) newBoard[ai] = 'O';
    result = checkWinner(newBoard);
    setBoard(newBoard);
    if (result) {
      setWinner(result);
      if (result === 'O') setAiScoreVal(a => a + 1);
      if (result === 'X') { setPlayerScore(p => p + 100); onScore(playerScore + 100); }
    }
  }, [board, winner, playerScore, onScore]);

  const restart = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
  };

  return (
    <div className="game-overlay">
      <div className="game-overlay-header">
        <button className="game-back-btn" onClick={onBack}>✕</button>
        <span className="game-score-display">You: {playerScore} | AI: {aiScoreVal}</span>
      </div>
      <div className="ttt-board">
        {board.map((cell, i) => (
          <button key={i} className={`ttt-cell ${cell ? 'filled' : ''}`} onClick={() => handleClick(i)}>
            {cell && <span className={`ttt-mark ${cell === 'X' ? 'x-mark' : 'o-mark'}`}>{cell}</span>}
          </button>
        ))}
      </div>
      {winner && (
        <div className="game-over-overlay">
          <h2>{winner === 'draw' ? 'Draw!' : winner === 'X' ? 'You Win! 🎉' : 'AI Wins!'}</h2>
          <button className="btn-primary" onClick={restart}>Play Again</button>
        </div>
      )}
    </div>
  );
}
