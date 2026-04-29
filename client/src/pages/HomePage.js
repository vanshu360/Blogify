import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { postAPI } from '../services/api';
import PostCard from '../components/PostCard';
import LandingPage from './LandingPage';
import './HomePage.css';

function HomePage() {
  const { isAuthenticated } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';

  useEffect(() => {
    fetchPosts();
  }, [searchQuery]);

  const fetchPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await postAPI.getPosts(searchQuery);
      setPosts(data);
    } catch (err) {
      setError('Failed to load posts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Show the conversion landing page for non-authenticated visitors (no search)
  if (!isAuthenticated && !searchQuery) {
    return <LandingPage />;
  }

  return (
    <div className="home-page">
      {/* Hero Section — only show when no search */}
      {!searchQuery && (
        <section className="hero" id="hero-section">
          <div className="hero-bg-orb hero-orb-1"></div>
          <div className="hero-bg-orb hero-orb-2"></div>
          <div className="container hero-content">
            <h1 className="hero-title">
              Write. Share. <span className="text-gradient">Inspire.</span>
            </h1>
            <p className="hero-subtitle">
              A free platform for everyone to share their stories, ideas, and
              knowledge with the world. No paywalls. No barriers.
            </p>
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="hero-stat-number">{posts.length}</span>
                <span className="hero-stat-label">Articles</span>
              </div>
              <div className="hero-stat-divider"></div>
              <div className="hero-stat">
                <span className="hero-stat-number">∞</span>
                <span className="hero-stat-label">Topics</span>
              </div>
              <div className="hero-stat-divider"></div>
              <div className="hero-stat">
                <span className="hero-stat-number">Free</span>
                <span className="hero-stat-label">Forever</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Posts Feed */}
      <section className="feed-section container" id="posts-feed">
        <div className="feed-header">
          <h2>
            {searchQuery ? (
              <>Results for "<span className="text-gradient">{searchQuery}</span>"</>
            ) : (
              'Latest Articles'
            )}
          </h2>
          {searchQuery && (
            <p className="feed-result-count">
              {posts.length} article{posts.length !== 1 ? 's' : ''} found
            </p>
          )}
        </div>

        {loading ? (
          <div className="posts-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="post-card-skeleton card">
                <div className="skeleton skeleton-image"></div>
                <div style={{ padding: 'var(--space-lg)' }}>
                  <div className="skeleton skeleton-text" style={{ width: '40%' }}></div>
                  <div className="skeleton skeleton-title"></div>
                  <div className="skeleton skeleton-text"></div>
                  <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <h3>{searchQuery ? 'No articles found' : 'No articles yet'}</h3>
            <p>
              {searchQuery
                ? 'Try a different search term.'
                : 'Be the first to share your story!'}
            </p>
          </div>
        ) : (
          <div className="posts-grid">
            {posts.map((post, index) => (
              <PostCard key={post._id} post={post} index={index} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default HomePage;
