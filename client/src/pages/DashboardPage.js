import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { authAPI, postAPI, getImageUrl } from '../services/api';
import './DashboardPage.css';

function DashboardPage() {
  const { user, updateProfile, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Profile form
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setBio(user.bio || '');
    }
    fetchMyPosts();
  }, [user]);

  const fetchMyPosts = async () => {
    setLoading(true);
    try {
      const { data } = await authAPI.getMyPosts();
      setPosts(data);
    } catch (err) {
      console.error('Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg({ type: '', text: '' });
    try {
      await updateProfile({ username: username.trim(), bio: bio.trim() });
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile',
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await postAPI.deletePost(postId);
      setPosts(posts.filter((p) => p._id !== postId));
    } catch (err) {
      alert('Failed to delete post');
    }
  };

  const totalLikes = posts.reduce((sum, p) => sum + (p.likes?.length || 0), 0);
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
      })
    : 'Recently';

  return (
    <div className="dashboard-page">
      <div className="container dashboard-container animate-fade-in-up">
        {/* Profile Header */}
        <div className="dashboard-header">
          <div className="dashboard-avatar-section">
            <div className="avatar avatar-lg dashboard-avatar">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="dashboard-user-info">
              <h1 className="dashboard-username">{user?.username}</h1>
              <p className="dashboard-email">{user?.email}</p>
              <p className="dashboard-joined">Member since {memberSince}</p>
            </div>
          </div>
          <div className="dashboard-quick-stats">
            <div className="quick-stat">
              <span className="quick-stat-number">{posts.length}</span>
              <span className="quick-stat-label">Posts</span>
            </div>
            <div className="quick-stat-divider"></div>
            <div className="quick-stat">
              <span className="quick-stat-number">{totalLikes}</span>
              <span className="quick-stat-label">Likes</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`dashboard-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
            id="tab-overview"
          >
            📊 My Posts
          </button>
          <button
            className={`dashboard-tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
            id="tab-settings"
          >
            ⚙️ Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className="dashboard-content">
          {/* ===== MY POSTS TAB ===== */}
          {activeTab === 'overview' && (
            <div className="dashboard-posts animate-fade-in">
              <div className="dashboard-section-header">
                <h2>Your Articles</h2>
                <Link to="/create" className="btn btn-primary btn-sm">
                  ✍️ New Post
                </Link>
              </div>

              {loading ? (
                <div className="dashboard-posts-list">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="dashboard-post-item">
                      <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
                      <div className="skeleton skeleton-text" style={{ width: '30%' }}></div>
                    </div>
                  ))}
                </div>
              ) : posts.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📝</div>
                  <h3>No posts yet</h3>
                  <p>Start writing and share your thoughts with the world!</p>
                  <Link to="/create" className="btn btn-primary" style={{ marginTop: '16px' }}>
                    Write Your First Post
                  </Link>
                </div>
              ) : (
                <div className="dashboard-posts-list">
                  {posts.map((post) => (
                    <div key={post._id} className="dashboard-post-item">
                      <div className="dashboard-post-left">
                        {post.image && (
                          <div className="dashboard-post-thumb">
                            <img src={getImageUrl(post.image)} alt="" />
                          </div>
                        )}
                        <div className="dashboard-post-info">
                          <Link to={`/post/${post._id}`} className="dashboard-post-title">
                            {post.title}
                          </Link>
                          <div className="dashboard-post-meta">
                            <span className="badge">{post.category || 'General'}</span>
                            <span>
                              {new Date(post.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                            <span>♥ {post.likes?.length || 0}</span>
                          </div>
                        </div>
                      </div>
                      <div className="dashboard-post-actions">
                        <Link
                          to={`/edit/${post._id}`}
                          className="btn btn-sm btn-secondary"
                        >
                          Edit
                        </Link>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeletePost(post._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===== SETTINGS TAB ===== */}
          {activeTab === 'settings' && (
            <div className="dashboard-settings animate-fade-in">
              {/* Profile Settings */}
              <div className="settings-section">
                <h2>Profile Settings</h2>
                <p className="settings-description">
                  Update your profile information visible to other users.
                </p>

                {profileMsg.text && (
                  <div className={`alert alert-${profileMsg.type}`}>
                    {profileMsg.text}
                  </div>
                )}

                <form onSubmit={handleProfileUpdate} className="settings-form" id="profile-form">
                  <div className="form-group">
                    <label htmlFor="settings-username">Username</label>
                    <input
                      type="text"
                      id="settings-username"
                      className="form-input"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      minLength={3}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="settings-bio">Bio</label>
                    <textarea
                      id="settings-bio"
                      className="form-textarea"
                      placeholder="Tell the world about yourself..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      maxLength={300}
                      rows={4}
                    />
                    <span className="char-count">{bio.length}/300</span>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={profileLoading}
                    id="save-profile-btn"
                  >
                    {profileLoading ? (
                      <><div className="spinner"></div> Saving...</>
                    ) : (
                      '💾 Save Changes'
                    )}
                  </button>
                </form>
              </div>

              {/* Appearance Settings */}
              <div className="settings-section">
                <h2>Appearance</h2>
                <p className="settings-description">
                  Customize how Blogify looks for you.
                </p>
                <div className="theme-setting">
                  <div className="theme-setting-info">
                    <span className="theme-setting-label">Theme Mode</span>
                    <span className="theme-setting-value">
                      Currently using <strong>{isDark ? 'Dark' : 'Light'}</strong> mode
                    </span>
                  </div>
                  <button
                    className="theme-switch"
                    onClick={toggleTheme}
                    id="theme-switch-btn"
                    aria-label="Toggle theme"
                  >
                    <span className={`theme-switch-track ${isDark ? '' : 'light'}`}>
                      <span className="theme-switch-thumb">
                        {isDark ? '🌙' : '☀️'}
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              {/* Account Info */}
              <div className="settings-section">
                <h2>Account</h2>
                <div className="account-info-grid">
                  <div className="account-info-item">
                    <span className="account-info-label">Email</span>
                    <span className="account-info-value">{user?.email}</span>
                  </div>
                  <div className="account-info-item">
                    <span className="account-info-label">Member Since</span>
                    <span className="account-info-value">{memberSince}</span>
                  </div>
                  <div className="account-info-item">
                    <span className="account-info-label">Total Posts</span>
                    <span className="account-info-value">{posts.length}</span>
                  </div>
                  <div className="account-info-item">
                    <span className="account-info-label">Total Likes</span>
                    <span className="account-info-value">{totalLikes}</span>
                  </div>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="settings-section danger-zone">
                <h2>Session</h2>
                <p className="settings-description">
                  Log out of your account on this device.
                </p>
                <button
                  className="btn btn-danger"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  id="dashboard-logout-btn"
                >
                  🚪 Log Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
