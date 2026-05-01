import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { postAPI, commentAPI, getImageUrl } from '../services/api';
import './PostCard.css';

function PostCard({ post, index, onPostUpdate }) {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  // Like state
  const [likes, setLikes] = useState(post.likes || []);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const liked = isAuthenticated && likes.some((id) => id === user?._id || id?._id === user?._id);

  // Comment state
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  // Share state
  // Share state
  const [showShareToast, setShowShareToast] = useState(false);

  // Save state
  const [isSaved, setIsSaved] = useState(
    user?.savedPosts?.some((id) => id === post._id || id?._id === post._id) || false
  );
  const [saveAnimating, setSaveAnimating] = useState(false);

  const excerpt =
    post.content.length > 150
      ? post.content.substring(0, 150) + '...'
      : post.content;

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // --- LIKE ---
  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return navigate('/login');
    
    // Optimistic UI update for instant feedback
    setLikeAnimating(true);
    const userId = user?._id;
    const isCurrentlyLiked = likes.some((id) => id === userId || id?._id === userId);
    const previousLikes = [...likes];
    
    if (isCurrentlyLiked) {
      setLikes(likes.filter((id) => id !== userId && id?._id !== userId));
    } else {
      setLikes([...likes, userId]);
    }
    setTimeout(() => setLikeAnimating(false), 300);

    try {
      const { data } = await postAPI.toggleLike(post._id);
      setLikes(data.likes); // sync with server
    } catch (err) {
      console.error('Like failed');
      setLikes(previousLikes); // rollback on error
    }
  };

  // --- COMMENTS ---
  const handleToggleComments = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!showComments && !commentsLoaded) {
      try {
        const { data } = await commentAPI.getComments(post._id);
        setComments(data);
        setCommentsLoaded(true);
      } catch (err) {
        console.error('Failed to load comments');
      }
    }
    setShowComments(!showComments);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!newComment.trim() || !isAuthenticated) return;
    setCommentLoading(true);
    try {
      const { data } = await commentAPI.addComment(post._id, newComment.trim());
      setComments([data, ...comments]);
      setNewComment('');
    } catch (err) {
      console.error('Comment failed');
    } finally {
      setCommentLoading(false);
    }
  };

  // --- SHARE ---
  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/post/${post._id}`;
    navigator.clipboard.writeText(url).then(() => {
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2000);
    }).catch(() => {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2000);
    });
  };

  // --- SAVE ---
  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return navigate('/login');
    
    setSaveAnimating(true);
    const previousState = isSaved;
    setIsSaved(!isSaved);
    setTimeout(() => setSaveAnimating(false), 300);

    try {
      const { data } = await postAPI.toggleSave(post._id);
      // Update global user context with new savedPosts array
      // so it persists across navigation
      // (This requires exposing setUser, which is already in useAuth)
    } catch (err) {
      console.error('Save failed');
      setIsSaved(previousState);
    }
  };

  const formatCommentDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div
      className="post-card card animate-fade-in-up"
      style={{ animationDelay: `${index * 0.08}s` }}
      id={`post-card-${post._id}`}
    >
      {/* Clickable header area links to post */}
      <Link to={`/post/${post._id}`} className="post-card-link">
        {post.image && (
          <div className="post-card-image">
            <img src={getImageUrl(post.image)} alt={post.title} loading="lazy" />
          </div>
        )}
        <div className="post-card-body">
          <div className="post-card-meta">
            <span className="badge">{post.category || 'General'}</span>
            <span className="post-card-date">{formattedDate}</span>
          </div>
          <h3 className="post-card-title">{post.title}</h3>
          <p className="post-card-excerpt">{excerpt}</p>
          <div className="post-card-author-row">
            <div className="avatar avatar-sm">
              {post.author?.username?.charAt(0).toUpperCase() || '?'}
            </div>
            <span>{post.author?.username || 'Anonymous'}</span>
          </div>
        </div>
      </Link>

      {/* Feed-level interaction bar */}
      <div className="post-card-actions-bar">
        <button
          className={`feed-action-btn feed-like-btn ${liked ? 'liked' : ''} ${likeAnimating ? 'animating' : ''}`}
          onClick={handleLike}
          aria-label="Like"
          id={`like-btn-${post._id}`}
        >
          <svg viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" width="18" height="18">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <span>{likes.length}</span>
        </button>

        <button
          className={`feed-action-btn feed-comment-btn ${showComments ? 'active' : ''}`}
          onClick={handleToggleComments}
          aria-label="Comment"
          id={`comment-btn-${post._id}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>{commentsLoaded ? comments.length : ''}</span>
        </button>

        <button
          className="feed-action-btn feed-share-btn"
          onClick={handleShare}
          aria-label="Share"
          id={`share-btn-${post._id}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <span>Share</span>
        </button>

        <button
          className={`feed-action-btn feed-save-btn ${isSaved ? 'saved' : ''} ${saveAnimating ? 'animating' : ''}`}
          onClick={handleSave}
          aria-label="Save Post"
          id={`save-btn-${post._id}`}
        >
          <svg viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" width="18" height="18">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>

        {/* Share toast */}
        {showShareToast && (
          <div className="share-toast animate-fade-in">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Link copied!
          </div>
        )}
      </div>

      {/* Inline Comment Section */}
      {showComments && (
        <div className="post-card-comments animate-fade-in" onClick={(e) => e.stopPropagation()}>
          {isAuthenticated ? (
            <form className="feed-comment-form" onSubmit={handleAddComment}>
              <div className="avatar avatar-sm">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <input
                type="text"
                className="feed-comment-input"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                id={`comment-input-${post._id}`}
              />
              <button
                type="submit"
                className="feed-comment-submit"
                disabled={commentLoading || !newComment.trim()}
                id={`comment-submit-${post._id}`}
              >
                {commentLoading ? '...' : '→'}
              </button>
            </form>
          ) : (
            <p className="feed-comment-login">
              <Link to="/login">Log in</Link> to comment
            </p>
          )}
          <div className="feed-comments-list">
            {comments.length === 0 ? (
              <p className="feed-comments-empty">No comments yet. Be the first!</p>
            ) : (
              comments.slice(0, 5).map((c) => (
                <div key={c._id} className="feed-comment-item">
                  <div className="avatar avatar-sm" style={{ width: 28, height: 28, fontSize: '0.7rem' }}>
                    {c.author?.username?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div className="feed-comment-body">
                    <div className="feed-comment-meta">
                      <span className="feed-comment-author">{c.author?.username || 'Anonymous'}</span>
                      <span className="feed-comment-date">{formatCommentDate(c.createdAt)}</span>
                    </div>
                    <p className="feed-comment-text">{c.content}</p>
                  </div>
                </div>
              ))
            )}
            {comments.length > 5 && (
              <Link to={`/post/${post._id}`} className="feed-comments-more">
                View all {comments.length} comments →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PostCard;
