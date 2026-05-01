import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postAPI, getImageUrl } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import CommentSection from '../components/CommentSection';
import './PostDetailPage.css';

function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    setLoading(true);
    try {
      const { data } = await postAPI.getPost(id);
      setPost(data);
      setLikesCount(data.likes?.length || 0);
      setLiked(data.likes?.some((likeId) => likeId === user?._id) || false);
    } catch (err) {
      setError('Post not found or failed to load.');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) return navigate('/login');
    try {
      setLikeAnimating(true);
      const { data } = await postAPI.toggleLike(id);
      setLikesCount(data.likesCount);
      setLiked(data.likes.includes(user._id));
      setTimeout(() => setLikeAnimating(false), 300);
    } catch (err) {
      console.error('Like failed');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    setDeleting(true);
    try {
      await postAPI.deletePost(id);
      navigate('/');
    } catch (err) {
      setError('Failed to delete post.');
      setDeleting(false);
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2500);
    }).catch(() => {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2500);
    });
  };

  const isOwner = user && post?.author?._id === user._id;

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  // Estimated reading time
  const getReadTime = (text) => {
    if (!text) return '1 min';
    const words = text.trim().split(/\s+/).length;
    const mins = Math.max(1, Math.ceil(words / 200));
    return `${mins} min read`;
  };

  if (loading) {
    return (
      <div className="post-detail-page">
        <div className="container post-detail-container">
          <div className="skeleton skeleton-title" style={{ width: '60%', height: '40px' }}></div>
          <div className="skeleton" style={{ height: '20px', width: '30%', marginBottom: '24px' }}></div>
          <div className="skeleton skeleton-image" style={{ height: '400px' }}></div>
          <div className="skeleton skeleton-text"></div>
          <div className="skeleton skeleton-text"></div>
          <div className="skeleton skeleton-text" style={{ width: '80%' }}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="post-detail-page">
        <div className="container post-detail-container">
          <div className="alert alert-error">{error}</div>
          <Link to="/" className="btn btn-secondary" style={{ marginTop: '16px' }}>
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="post-detail-page">
      <article className="container post-detail-container animate-fade-in-up" id="post-detail">
        {/* Header */}
        <header className="post-detail-header">
          <div className="post-detail-top-row">
            <span className="badge">{post.category || 'General'}</span>
            <span className="post-read-time">📖 {getReadTime(post.content)}</span>
          </div>
          <h1 className="post-detail-title">{post.title}</h1>
          <div className="post-detail-meta">
            <div className="post-detail-author">
              <div className="avatar">
                {post.author?.username?.charAt(0).toUpperCase() || '?'}
              </div>
              <div>
                <span className="author-name">{post.author?.username || 'Anonymous'}</span>
                <span className="post-date">{formatDate(post.createdAt)}</span>
              </div>
            </div>
            {isOwner && (
              <div className="post-detail-actions">
                <Link
                  to={`/edit/${post._id}`}
                  className="btn btn-sm btn-secondary"
                  id="edit-post-btn"
                >
                  ✏️ Edit
                </Link>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={handleDelete}
                  disabled={deleting}
                  id="delete-post-btn"
                >
                  {deleting ? 'Deleting...' : '🗑️ Delete'}
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Image */}
        {post.image && (
          <div className="post-detail-image">
            <img src={getImageUrl(post.image)} alt={post.title} />
          </div>
        )}

        {/* Content */}
        <div className="post-detail-content">
          {post.content.split('\n').map((paragraph, i) =>
            paragraph.trim() ? <p key={i}>{paragraph}</p> : <br key={i} />
          )}
        </div>

        {/* ═══ Engagement Bar — Like, Comment, Share ═══ */}
        <div className="post-detail-engagement" id="engagement-bar">
          {/* Like */}
          <button
            className={`engagement-btn like-button ${liked ? 'liked' : ''} ${likeAnimating ? 'animating' : ''}`}
            onClick={handleLike}
            id="like-btn"
            aria-label={liked ? 'Unlike' : 'Like'}
          >
            <svg viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" width="22" height="22">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            <span>{likesCount} {likesCount === 1 ? 'Like' : 'Likes'}</span>
          </button>

          {/* Comment Scroll-to */}
          <button
            className="engagement-btn comment-scroll-btn"
            onClick={() => {
              document.getElementById('comment-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            id="comment-scroll-btn"
            aria-label="Jump to comments"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>{post.comments?.length || 0} Comments</span>
          </button>

          {/* Share */}
          <button
            className="engagement-btn share-button"
            onClick={handleShare}
            id="share-btn"
            aria-label="Share post"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>Share</span>
          </button>
        </div>

        {/* Share Toast Notification */}
        {showShareToast && (
          <div className="detail-share-toast animate-fade-in">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Link copied to clipboard!
          </div>
        )}

        {/* Divider */}
        <hr className="post-divider" />

        {/* Comments */}
        <CommentSection postId={post._id} comments={post.comments || []} />
      </article>
    </div>
  );
}

export default PostDetailPage;
