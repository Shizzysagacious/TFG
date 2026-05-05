import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlass,
  GameController,
  Trophy,
  CaretRight,
  UserPlus,
  UsersThree,
} from '@phosphor-icons/react';
import { api } from '../api/client';

interface Friend {
  id: number;
  username: string;
  avatar: string | null;
  games_played: number;
  high_score: number;
}

export default function FriendsPage() {
  const navigate = useNavigate();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [searchResults, setSearchResults] = useState<Friend[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetchFriends();
  }, []);

  const fetchFriends = async () => {
    try {
      const data = await api.get<Friend[]>('/auth/friends/');
      setFriends(data);
    } catch (err) {
      console.error('Friends error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const data = await api.get<Friend[]>(`/auth/users/search/?q=${encodeURIComponent(query)}`);
        setSearchResults(data);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const addFriend = async (userId: number) => {
    try {
      await api.post(`/auth/friends/${userId}/add/`);
      await fetchFriends();
      setQuery('');
    } catch (err) {
      console.error('Add friend error:', err);
    }
  };

  const displayList = query.length >= 2 ? searchResults : friends;
  const isSearchMode = query.length >= 2;

  return (
    <div className="app-content no-snap">
      <div className="page-header">
        <h1 className="page-title">Friends</h1>
        <span className="count-badge">
          <UsersThree size={14} weight="fill" />
          {friends.length}
        </span>
      </div>

      <div className="search-box">
        <MagnifyingGlass size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search for players..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          id="friends-search"
        />
      </div>

      <div className="friends-list fade-in">
        {loading && (
          <div className="loading-screen" style={{ height: '200px' }}>
            <div className="spinner" />
          </div>
        )}

        {!loading && displayList.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">
              {isSearchMode ? '🔍' : '👋'}
            </div>
            <h3 className="empty-state-title">
              {isSearchMode ? 'No players found' : 'No friends yet'}
            </h3>
            <p className="empty-state-text">
              {isSearchMode
                ? 'Try a different search term'
                : 'Search for players to add them as friends!'}
            </p>
          </div>
        )}

        {!loading &&
          displayList.map((user) => {
            const isFriend = friends.some((f) => f.id === user.id);
            return (
              <div
                className="friend-card"
                key={user.id}
                onClick={() => navigate(`/profile/${user.id}`)}
                id={`friend-${user.id}`}
              >
                <div className="friend-avatar">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.username} />
                  ) : (
                    user.username.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="friend-info">
                  <div className="friend-name">{user.username}</div>
                  <div className="friend-stats">
                    <span className="friend-stat">
                      <GameController size={14} />
                      <span className="friend-stat-value">{user.games_played}</span> played
                    </span>
                    <span className="friend-stat">
                      <Trophy size={14} />
                      <span className="friend-stat-value">{user.high_score.toLocaleString()}</span> best
                    </span>
                  </div>
                </div>

                {isSearchMode && !isFriend ? (
                  <button
                    className="btn-secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      addFriend(user.id);
                    }}
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                  >
                    <UserPlus size={16} weight="bold" />
                  </button>
                ) : (
                  <CaretRight size={18} className="friend-arrow" />
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
