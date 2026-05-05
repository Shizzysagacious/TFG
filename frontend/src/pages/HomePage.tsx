import { useState, useEffect, useCallback, useRef } from 'react';
import { Fire, TrendUp } from '@phosphor-icons/react';
import GameCard from '../components/GameCard';
import type { Game } from '../components/GameCard';
import { api } from '../api/client';

interface FeedResponse {
  count: number;
  next: string | null;
  results: Game[];
}

export default function HomePage() {
  const [tab, setTab] = useState<'most_liked' | 'best'>('most_liked');
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchGames = useCallback(async (pageNum: number, reset = false) => {
    try {
      setLoading(true);
      const res = await api.get<FeedResponse>(
        `/games/feed/?tab=${tab}&page=${pageNum}`
      );
      setGames((prev) => (reset ? res.results : [...prev, ...res.results]));
      setHasMore(!!res.next);
    } catch (err) {
      console.error('Feed error:', err);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    setPage(1);
    setGames([]);
    fetchGames(1, true);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [tab, fetchGames]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || loading || !hasMore) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 200) {
      const next = page + 1;
      setPage(next);
      fetchGames(next);
    }
  };

  const handleLikeUpdate = (gameId: number, liked: boolean, newCount: number) => {
    setGames((prev) =>
      prev.map((g) =>
        g.id === gameId ? { ...g, is_liked: liked, like_count: newCount } : g
      )
    );
  };

  return (
    <>
      {/* Feed tabs */}
      <div className="feed-header">
        <div className="feed-tabs">
          <button
            className={`feed-tab ${tab === 'most_liked' ? 'active' : ''}`}
            onClick={() => setTab('most_liked')}
            id="feed-tab-most-liked"
          >
            <Fire size={14} weight="fill" style={{ marginRight: 4, verticalAlign: 'middle' }} />
            Most Liked
          </button>
          <button
            className={`feed-tab ${tab === 'best' ? 'active' : ''}`}
            onClick={() => setTab('best')}
            id="feed-tab-best"
          >
            <TrendUp size={14} weight="bold" style={{ marginRight: 4, verticalAlign: 'middle' }} />
            Best
          </button>
        </div>
      </div>

      {/* Scrollable game feed */}
      <div
        className="app-content"
        ref={scrollRef}
        onScroll={handleScroll}
        id="game-feed"
      >
        {games.map((game) => (
          <GameCard key={game.id} game={game} onLikeUpdate={handleLikeUpdate} />
        ))}

        {loading && (
          <div className="loading-screen" style={{ height: games.length > 0 ? '120px' : '100%' }}>
            <div className="spinner" />
          </div>
        )}

        {!loading && games.length === 0 && (
          <div className="empty-state" style={{ height: '60vh' }}>
            <div className="empty-state-icon">🎮</div>
            <h3 className="empty-state-title">No games yet</h3>
            <p className="empty-state-text">Games will appear here once they're added.</p>
          </div>
        )}
      </div>
    </>
  );
}
