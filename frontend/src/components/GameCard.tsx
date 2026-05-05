import { useState } from 'react';
import {
  Heart,
  ShareNetwork,
  Play,
  GameController,
  Lightning,
  Trophy,
  Eye,
} from '@phosphor-icons/react';
import { api } from '../api/client';
import GamePlayer from '../games/GamePlayer';

export interface Game {
  id: number;
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  category: string;
  like_count: number;
  play_count: number;
  share_count: number;
  color: string;
  is_liked: boolean;
}

interface GameCardProps {
  game: Game;
  onLikeUpdate?: (gameId: number, liked: boolean, newCount: number) => void;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  action: <Lightning size={14} weight="bold" />,
  puzzle: <Eye size={14} weight="bold" />,
  arcade: <GameController size={14} weight="bold" />,
  strategy: <Trophy size={14} weight="bold" />,
  adventure: <GameController size={14} weight="bold" />,
  casual: <GameController size={14} weight="bold" />,
};

function formatCount(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toString();
}

export default function GameCard({ game, onLikeUpdate }: GameCardProps) {
  const [liked, setLiked] = useState(game.is_liked);
  const [likeCount, setLikeCount] = useState(game.like_count);
  const [animateLike, setAnimateLike] = useState(false);
  const [playing, setPlaying] = useState(false);

  const handleLike = async () => {
    try {
      const res = await api.post<{ liked: boolean; like_count: number }>(
        `/games/${game.id}/like/`
      );
      setLiked(res.liked);
      setLikeCount(res.like_count);
      if (res.liked) {
        setAnimateLike(true);
        setTimeout(() => setAnimateLike(false), 400);
      }
      onLikeUpdate?.(game.id, res.liked, res.like_count);
    } catch (err) {
      console.error('Like failed:', err);
    }
  };

  const handleShare = async () => {
    try {
      await api.post(`/games/${game.id}/share/`);
      if (navigator.share) {
        navigator.share({
          title: game.title,
          text: `Check out ${game.title} on TFG!`,
          url: window.location.href,
        });
      } else {
        navigator.clipboard.writeText(
          `Check out ${game.title} on TFG! ${window.location.href}`
        );
      }
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  const handlePlay = () => {
    setPlaying(true);
  };

  const handleGameScore = async (score: number) => {
    try {
      await api.post(`/games/${game.id}/play/`, { score });
    } catch (err) {
      console.error('Play record failed:', err);
    }
  };

  const handleBack = () => {
    setPlaying(false);
  };

  if (playing) {
    return <GamePlayer slug={game.slug} onScore={handleGameScore} onBack={handleBack} />;
  }

  return (
    <div className="game-card" id={`game-card-${game.id}`}>
      {/* Background */}
      <div
        className="game-card-bg"
        style={{ background: `linear-gradient(135deg, ${game.color}33 0%, ${game.color}11 100%)` }}
      >
        {game.thumbnail ? (
          <img src={game.thumbnail} alt={game.title} className="game-card-thumbnail" />
        ) : (
          <div className="game-card-placeholder" style={{ color: game.color }}>
            <GameController weight="fill" />
          </div>
        )}
      </div>

      {/* Gradient overlay */}
      <div className="game-card-overlay" />

      {/* Play button */}
      <button className="play-btn" onClick={handlePlay} id={`play-${game.id}`}>
        <Play size={28} weight="fill" />
      </button>

      {/* Game info */}
      <div className="game-card-content">
        <span
          className="game-card-category"
          style={{ background: `${game.color}33`, color: game.color }}
        >
          {CATEGORY_ICONS[game.category]} {game.category}
        </span>
        <h2 className="game-card-title">{game.title}</h2>
        <p className="game-card-desc">{game.description}</p>
        <div className="game-card-stats">
          <span className="game-stat">
            <Heart size={14} weight="fill" /> {formatCount(likeCount)}
          </span>
          <span className="game-stat">
            <Play size={14} weight="fill" /> {formatCount(game.play_count)} plays
          </span>
        </div>
      </div>

      {/* Side actions */}
      <div className="game-actions">
        <button className="action-btn" onClick={handleLike} id={`like-${game.id}`}>
          <div className={`action-btn-icon ${liked ? 'liked' : ''} ${animateLike ? 'pop' : ''}`}>
            <Heart size={22} weight={liked ? 'fill' : 'regular'} />
          </div>
          <span className="action-btn-count">{formatCount(likeCount)}</span>
        </button>

        <button className="action-btn" onClick={handleShare} id={`share-${game.id}`}>
          <div className="action-btn-icon">
            <ShareNetwork size={22} weight="regular" />
          </div>
          <span className="action-btn-count">Share</span>
        </button>
      </div>
    </div>
  );
}
