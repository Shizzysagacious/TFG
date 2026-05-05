import { lazy, Suspense } from 'react';

const games: Record<string, React.LazyExoticComponent<React.ComponentType<{ onScore: (s: number) => void; onBack: () => void }>>> = {
  snake: lazy(() => import('./SnakeGame')),
  twenty48: lazy(() => import('./Twenty48Game')),
  flappy: lazy(() => import('./FlappyGame')),
  memory: lazy(() => import('./MemoryGame')),
  whack: lazy(() => import('./WhackGame')),
  tictactoe: lazy(() => import('./TicTacToeGame')),
  breakout: lazy(() => import('./BreakoutGame')),
  colortap: lazy(() => import('./ColorTapGame')),
  dodge: lazy(() => import('./DodgeGame')),
  mathrush: lazy(() => import('./MathRushGame')),
};

interface Props {
  slug: string;
  onScore: (score: number) => void;
  onBack: () => void;
}

export default function GamePlayer({ slug, onScore, onBack }: Props) {
  const GameComponent = games[slug];

  if (!GameComponent) {
    return (
      <div className="game-overlay">
        <div className="game-overlay-header">
          <button className="game-back-btn" onClick={onBack}>✕</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-secondary)' }}>
          <p>Game not found</p>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={
      <div className="game-overlay">
        <div className="loading-screen"><div className="spinner" /></div>
      </div>
    }>
      <GameComponent onScore={onScore} onBack={onBack} />
    </Suspense>
  );
}
