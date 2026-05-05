import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  GameController,
  Trophy,
  Heart,
  SignOut,
  PencilSimple,
  ArrowLeft,
  UserPlus,
  UserMinus,
  Users,
} from '@phosphor-icons/react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../api/client';

interface UserProfile {
  id: number;
  username: string;
  email?: string;
  avatar: string | null;
  bio: string;
  games_played: number;
  high_score: number;
  total_likes_given?: number;
  friends_count: number;
  date_joined?: string;
}

export default function ProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user: currentUser, logout, refreshUser } = useAuth();

  const isOwnProfile = !userId;
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [isFriend, setIsFriend] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      if (isOwnProfile) {
        const data = await api.get<UserProfile>('/auth/profile/');
        setProfile(data);
        setBio(data.bio);
      } else {
        const data = await api.get<UserProfile>(`/auth/users/${userId}/`);
        setProfile(data);
        // Check friendship
        const friends = await api.get<{ id: number }[]>('/auth/friends/');
        setIsFriend(friends.some((f) => f.id === data.id));
      }
    } catch (err) {
      console.error('Profile error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBio = async () => {
    try {
      await api.patch('/auth/profile/', { bio });
      await refreshUser();
      setEditing(false);
      fetchProfile();
    } catch (err) {
      console.error('Save error:', err);
    }
  };

  const handleFriendToggle = async () => {
    if (!profile) return;
    try {
      if (isFriend) {
        await api.post(`/auth/friends/${profile.id}/remove/`);
      } else {
        await api.post(`/auth/friends/${profile.id}/add/`);
      }
      setIsFriend(!isFriend);
    } catch (err) {
      console.error('Friend toggle error:', err);
    }
  };

  if (loading) {
    return (
      <div className="app-content no-snap">
        <div className="loading-screen">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="app-content no-snap">
        <div className="empty-state" style={{ height: '60vh' }}>
          <div className="empty-state-icon">😕</div>
          <h3 className="empty-state-title">User not found</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="app-content no-snap">
      <div className="profile-page fade-in">
        {/* Back button for other user profiles */}
        {!isOwnProfile && (
          <div className="page-header">
            <button onClick={() => navigate(-1)} className="btn-secondary" style={{ padding: '8px 12px' }}>
              <ArrowLeft size={18} weight="bold" />
            </button>
            <span />
          </div>
        )}

        {/* Profile header */}
        <div className="profile-header">
          <div className="profile-avatar">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.username} />
            ) : (
              profile.username.charAt(0).toUpperCase()
            )}
          </div>
          <h2 className="profile-username">{profile.username}</h2>
          {profile.bio && !editing && (
            <p className="profile-bio">{profile.bio}</p>
          )}
          {isOwnProfile && editing && (
            <div style={{ marginTop: 8, width: '100%', maxWidth: 280, zIndex: 1 }}>
              <textarea
                className="input-field"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="Tell people about yourself..."
                style={{ width: '100%', resize: 'none' }}
                id="bio-input"
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8, justifyContent: 'center' }}>
                <button className="btn-primary" onClick={handleSaveBio} style={{ padding: '8px 20px', fontSize: 13 }}>
                  Save
                </button>
                <button className="btn-secondary" onClick={() => setEditing(false)} style={{ padding: '8px 20px', fontSize: 13 }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Stats grid */}
        <div className="profile-stats-grid">
          <div className="profile-stat-card">
            <GameController size={22} weight="fill" style={{ color: 'var(--accent-primary)' }} />
            <span className="profile-stat-value">{profile.games_played}</span>
            <span className="profile-stat-label">Games Played</span>
          </div>
          <div className="profile-stat-card">
            <Trophy size={22} weight="fill" style={{ color: 'var(--accent-yellow)' }} />
            <span className="profile-stat-value">{profile.high_score.toLocaleString()}</span>
            <span className="profile-stat-label">High Score</span>
          </div>
          <div className="profile-stat-card">
            {isOwnProfile ? (
              <>
                <Heart size={22} weight="fill" style={{ color: 'var(--accent-pink)' }} />
                <span className="profile-stat-value">{profile.total_likes_given ?? 0}</span>
                <span className="profile-stat-label">Likes Given</span>
              </>
            ) : (
              <>
                <Users size={22} weight="fill" style={{ color: 'var(--accent-cyan)' }} />
                <span className="profile-stat-value">{profile.friends_count}</span>
                <span className="profile-stat-label">Friends</span>
              </>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="profile-actions">
          {isOwnProfile ? (
            <>
              <button className="btn-secondary" onClick={() => setEditing(true)} id="edit-profile">
                <PencilSimple size={16} weight="bold" style={{ marginRight: 6, verticalAlign: 'middle' }} />
                Edit Bio
              </button>
              <button className="btn-danger" onClick={logout} id="logout-btn">
                <SignOut size={16} weight="bold" style={{ marginRight: 6, verticalAlign: 'middle' }} />
                Log Out
              </button>
            </>
          ) : (
            <button
              className={isFriend ? 'btn-danger' : 'btn-primary'}
              onClick={handleFriendToggle}
              id="friend-toggle"
            >
              {isFriend ? (
                <>
                  <UserMinus size={16} weight="bold" style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  Remove Friend
                </>
              ) : (
                <>
                  <UserPlus size={16} weight="bold" style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  Add Friend
                </>
              )}
            </button>
          )}
        </div>

        {/* Member since */}
        {isOwnProfile && profile.date_joined && (
          <div className="profile-section">
            <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
              Member since {new Date(profile.date_joined).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
