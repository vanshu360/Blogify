import { useState, useEffect, useMemo } from 'react';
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
  const [savedPostsList, setSavedPostsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);

  // Search / Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Profile form
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  // Delete account
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setBio(user.bio || '');
    }
    fetchMyPosts();
    fetchStats();
    fetchSavedPosts();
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

  const fetchStats = async () => {
    try {
      const { data } = await authAPI.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats');
    }
  };

  const fetchSavedPosts = async () => {
    try {
      const { data } = await authAPI.getSavedPosts();
      setSavedPostsList(data);
    } catch (err) {
      console.error('Failed to fetch saved posts');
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

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') {
      alert('Please type DELETE to confirm.');
      return;
    }
    setDeleteLoading(true);
    try {
      await authAPI.deleteAccount();
      logout();
      navigate('/');
    } catch (err) {
      alert('Failed to delete account. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const totalLikes = posts.reduce((sum, p) => sum + (p.likes?.length || 0), 0);
  const publishedPosts = posts.filter((p) => p.status !== 'draft');
  const draftPosts = posts.filter((p) => p.status === 'draft');
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
      })
    : 'Recently';

  // Filtered + searched posts
  const filteredPosts = useMemo(() => {
    let result = posts;
    if (statusFilter === 'published') result = result.filter((p) => p.status !== 'draft');
    else if (statusFilter === 'draft') result = result.filter((p) => p.status === 'draft');

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [posts, statusFilter, searchQuery]);

  const tabs = [
    { id: 'overview', label: '📊 Overview', icon: '📊' },
    { id: 'posts', label: '📝 My Posts', icon: '📝' },
    { id: 'drafts', label: '📄 Drafts', icon: '📄' },
    { id: 'saved', label: '🔖 Saved', icon: '🔖' },
    { id: 'analytics', label: '📈 Analytics', icon: '📈' },
    { id: 'profile', label: '👤 Profile', icon: '👤' },
    { id: 'settings', label: '⚙️ Settings', icon: '⚙️' },
  ];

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
              <span className="quick-stat-number">{publishedPosts.length}</span>
              <span className="quick-stat-label">Posts</span>
            </div>
            <div className="quick-stat-divider"></div>
            <div className="quick-stat">
              <span className="quick-stat-number">{draftPosts.length}</span>
              <span className="quick-stat-label">Drafts</span>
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
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`dashboard-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              id={`tab-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="dashboard-content">

          {/* ===== OVERVIEW TAB ===== */}
          {activeTab === 'overview' && (
            <div className="dashboard-overview animate-fade-in">
              <div className="overview-cards">
                <div className="overview-card">
                  <div className="overview-card-icon overview-icon-posts">📝</div>
                  <div className="overview-card-info">
                    <span className="overview-card-number">{publishedPosts.length}</span>
                    <span className="overview-card-label">Published Posts</span>
                  </div>
                </div>
                <div className="overview-card">
                  <div className="overview-card-icon overview-icon-drafts">📄</div>
                  <div className="overview-card-info">
                    <span className="overview-card-number">{draftPosts.length}</span>
                    <span className="overview-card-label">Drafts</span>
                  </div>
                </div>
                <div className="overview-card">
                  <div className="overview-card-icon overview-icon-likes">❤️</div>
                  <div className="overview-card-info">
                    <span className="overview-card-number">{totalLikes}</span>
                    <span className="overview-card-label">Total Likes</span>
                  </div>
                </div>
                <div className="overview-card">
                  <div className="overview-card-icon overview-icon-comments">💬</div>
                  <div className="overview-card-info">
                    <span className="overview-card-number">{stats?.totalComments ?? '—'}</span>
                    <span className="overview-card-label">Comments</span>
                  </div>
                </div>
              </div>

              {/* Activity Summary */}
              <div className="overview-activity">
                <h3>Activity Summary</h3>
                <div className="activity-list">
                  {posts.slice(0, 5).map((post) => (
                    <div key={post._id} className="activity-item">
                      <span className="activity-dot" />
                      <div className="activity-info">
                        <Link to={`/post/${post._id}`} className="activity-title">
                          {post.title}
                        </Link>
                        <span className="activity-meta">
                          {post.status === 'draft' ? '📄 Draft' : '✅ Published'} · {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ♥ {post.likes?.length || 0}
                        </span>
                      </div>
                    </div>
                  ))}
                  {posts.length === 0 && (
                    <p className="activity-empty">No activity yet. Start writing!</p>
                  )}
                </div>
              </div>

              {/* Quick Action */}
              <div className="overview-action">
                <Link to="/create" className="btn btn-primary btn-lg">
                  ✍️ Create New Post
                </Link>
              </div>
            </div>
          )}

          {/* ===== MY POSTS TAB ===== */}
          {activeTab === 'posts' && (
            <div className="dashboard-posts animate-fade-in">
              <div className="dashboard-section-header">
                <h2>Your Articles</h2>
                <Link to="/create" className="btn btn-primary btn-sm">
                  ✍️ New Post
                </Link>
              </div>

              {/* Search & Filter Bar */}
              <div className="dashboard-filter-bar">
                <div className="dashboard-search-wrapper">
                  <svg className="dashboard-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search by title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="dashboard-search-input"
                    id="dashboard-search"
                  />
                </div>
                <select
                  className="form-select dashboard-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  id="status-filter"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Drafts</option>
                </select>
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
              ) : filteredPosts.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📝</div>
                  <h3>{searchQuery ? 'No matching posts' : 'No posts yet'}</h3>
                  <p>{searchQuery ? 'Try a different search term.' : 'Start writing and share your thoughts with the world!'}</p>
                  {!searchQuery && (
                    <Link to="/create" className="btn btn-primary" style={{ marginTop: '16px' }}>
                      Write Your First Post
                    </Link>
                  )}
                </div>
              ) : (
                <div className="dashboard-posts-list">
                  {filteredPosts.map((post) => (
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
                            <span className={`badge ${post.status === 'draft' ? 'badge-draft' : 'badge-published'}`}>
                              {post.status === 'draft' ? '📄 Draft' : '✅ Published'}
                            </span>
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
                        <Link to={`/post/${post._id}`} className="btn btn-sm btn-secondary">
                          View
                        </Link>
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

          {/* ===== DRAFTS TAB ===== */}
          {activeTab === 'drafts' && (
            <div className="dashboard-posts animate-fade-in">
              <div className="dashboard-section-header">
                <h2>Your Drafts</h2>
                <Link to="/create" className="btn btn-primary btn-sm">
                  ✍️ New Draft
                </Link>
              </div>

              {loading ? (
                <div className="dashboard-posts-list">
                  {[...Array(2)].map((_, i) => (
                    <div key={i} className="dashboard-post-item">
                      <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
                      <div className="skeleton skeleton-text" style={{ width: '30%' }}></div>
                    </div>
                  ))}
                </div>
              ) : draftPosts.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📄</div>
                  <h3>No drafts</h3>
                  <p>All your posts are published! Save a post as draft to see it here.</p>
                </div>
              ) : (
                <div className="dashboard-posts-list">
                  {draftPosts.map((post) => (
                    <div key={post._id} className="dashboard-post-item">
                      <div className="dashboard-post-left">
                        <div className="dashboard-post-info">
                          <span className="dashboard-post-title">
                            {post.title}
                          </span>
                          <div className="dashboard-post-meta">
                            <span className="badge">{post.category || 'General'}</span>
                            <span className="badge badge-draft">📄 Draft</span>
                            <span>
                              Last edited{' '}
                              {new Date(post.updatedAt || post.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="dashboard-post-actions">
                        <Link
                          to={`/edit/${post._id}`}
                          className="btn btn-sm btn-primary"
                        >
                          Continue Editing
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

          {/* ===== SAVED POSTS TAB ===== */}
          {activeTab === 'saved' && (
            <div className="dashboard-posts animate-fade-in">
              <div className="dashboard-section-header">
                <h2>Saved Posts</h2>
              </div>

              {loading ? (
                <div className="dashboard-posts-list">
                  {[...Array(2)].map((_, i) => (
                    <div key={i} className="dashboard-post-item">
                      <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
                      <div className="skeleton skeleton-text" style={{ width: '30%' }}></div>
                    </div>
                  ))}
                </div>
              ) : savedPostsList.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🔖</div>
                  <h3>No saved posts</h3>
                  <p>Bookmark posts you want to read later to find them here.</p>
                  <Link to="/" className="btn btn-primary" style={{ marginTop: '16px' }}>
                    Browse Feed
                  </Link>
                </div>
              ) : (
                <div className="dashboard-posts-list">
                  {savedPostsList.map((post) => (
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
                            <span>By {post.author?.username || 'Unknown'}</span>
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
                        <Link to={`/post/${post._id}`} className="btn btn-sm btn-secondary">
                          View
                        </Link>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={async () => {
                            await postAPI.toggleSave(post._id);
                            setSavedPostsList(savedPostsList.filter(p => p._id !== post._id));
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===== ANALYTICS TAB ===== */}
          {activeTab === 'analytics' && (
            <div className="dashboard-analytics animate-fade-in">
              <h2>Analytics</h2>
              <p className="settings-description">Basic stats about your content.</p>

              <div className="analytics-cards">
                <div className="analytics-card">
                  <span className="analytics-icon">📝</span>
                  <span className="analytics-number">{stats?.totalPosts ?? publishedPosts.length}</span>
                  <span className="analytics-label">Published</span>
                </div>
                <div className="analytics-card">
                  <span className="analytics-icon">📄</span>
                  <span className="analytics-number">{stats?.totalDrafts ?? draftPosts.length}</span>
                  <span className="analytics-label">Drafts</span>
                </div>
                <div className="analytics-card">
                  <span className="analytics-icon">❤️</span>
                  <span className="analytics-number">{stats?.totalLikes ?? totalLikes}</span>
                  <span className="analytics-label">Total Likes</span>
                </div>
                <div className="analytics-card">
                  <span className="analytics-icon">💬</span>
                  <span className="analytics-number">{stats?.totalComments ?? '—'}</span>
                  <span className="analytics-label">Total Comments</span>
                </div>
              </div>

              {/* Per-post breakdown */}
              <div className="analytics-breakdown">
                <h3>Post Performance</h3>
                <div className="analytics-table">
                  <div className="analytics-table-header">
                    <span>Post Title</span>
                    <span>Status</span>
                    <span>Likes</span>
                    <span>Date</span>
                  </div>
                  {posts.map((post) => (
                    <div key={post._id} className="analytics-table-row">
                      <Link to={`/post/${post._id}`} className="analytics-post-title">
                        {post.title}
                      </Link>
                      <span className={`badge ${post.status === 'draft' ? 'badge-draft' : 'badge-published'}`}>
                        {post.status === 'draft' ? 'Draft' : 'Published'}
                      </span>
                      <span>{post.likes?.length || 0}</span>
                      <span>{new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </div>
                  ))}
                  {posts.length === 0 && (
                    <p className="analytics-empty">No posts to analyze yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ===== PROFILE TAB ===== */}
          {activeTab === 'profile' && (
            <div className="dashboard-settings animate-fade-in">
              <div className="settings-section">
                <h2>Your Profile</h2>
                <p className="settings-description">
                  Your public-facing information visible to other users.
                </p>

                <div className="profile-card">
                  <div className="profile-card-header">
                    <div className="avatar avatar-lg">
                      {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3>{user?.username}</h3>
                      <p className="profile-card-email">{user?.email}</p>
                      <p className="profile-card-bio">{user?.bio || 'No bio added yet.'}</p>
                    </div>
                  </div>
                  <div className="profile-card-stats">
                    <div className="profile-stat">
                      <span className="profile-stat-number">{publishedPosts.length}</span>
                      <span className="profile-stat-label">Posts</span>
                    </div>
                    <div className="profile-stat">
                      <span className="profile-stat-number">{totalLikes}</span>
                      <span className="profile-stat-label">Likes</span>
                    </div>
                    <div className="profile-stat">
                      <span className="profile-stat-number">{memberSince}</span>
                      <span className="profile-stat-label">Joined</span>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 'var(--space-xl)' }}>
                  <button
                    className="btn btn-danger"
                    onClick={() => { logout(); navigate('/'); }}
                    id="profile-logout-btn"
                  >
                    🚪 Log Out
                  </button>
                </div>
              </div>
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

              {/* Session */}
              <div className="settings-section">
                <h2>Session</h2>
                <p className="settings-description">
                  Log out of your account on this device.
                </p>
                <button
                  className="btn btn-secondary"
                  onClick={() => { logout(); navigate('/'); }}
                  id="dashboard-logout-btn"
                >
                  🚪 Log Out
                </button>
              </div>

              {/* Danger Zone */}
              <div className="settings-section danger-zone">
                <h2>Danger Zone</h2>
                <p className="settings-description">
                  Permanently delete your account and all your data. This action cannot be undone.
                </p>
                <div className="delete-account-form">
                  <label htmlFor="delete-confirm" className="delete-confirm-label">
                    Type <strong>DELETE</strong> to confirm:
                  </label>
                  <input
                    type="text"
                    id="delete-confirm"
                    className="form-input delete-confirm-input"
                    value={deleteConfirm}
                    onChange={(e) => setDeleteConfirm(e.target.value)}
                    placeholder="Type DELETE"
                  />
                  <button
                    className="btn btn-danger"
                    onClick={handleDeleteAccount}
                    disabled={deleteConfirm !== 'DELETE' || deleteLoading}
                    id="delete-account-btn"
                  >
                    {deleteLoading ? (
                      <><div className="spinner"></div> Deleting...</>
                    ) : (
                      '🗑️ Delete Account Permanently'
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
