import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { commentAPI } from '../services/api';
import './CommentSection.css';

function CommentSection({ postId, comments: initialComments }) {
  const { isAuthenticated, user } = useAuth();
  const [comments, setComments] = useState(initialComments || []);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setLoading(true);
    setError('');
    try {
      const { data } = await commentAPI.addComment(postId, newComment.trim());
      setComments([data, ...comments]);
      setNewComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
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
    <div className="comment-section" id="comment-section">
      <h3 className="comment-section-title">
        Comments <span className="comment-count">({comments.length})</span>
      </h3>

      {/* Comment Form */}
      {isAuthenticated ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          <div className="comment-form-header">
            <div className="avatar avatar-sm">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <span className="comment-form-user">{user?.username}</span>
          </div>
          <textarea
            className="form-textarea comment-input"
            placeholder="Share your thoughts..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows="3"
            id="comment-textarea"
          />
          {error && <p className="form-error">{error}</p>}
          <div className="comment-form-actions">
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={loading || !newComment.trim()}
              id="submit-comment-btn"
            >
              {loading ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="comment-login-prompt">
          <p>Please <a href="/login">log in</a> to leave a comment.</p>
        </div>
      )}

      {/* Comments List */}
      <div className="comments-list">
        {comments.length === 0 ? (
          <div className="comments-empty">
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="comment-item animate-fade-in">
              <div className="comment-header">
                <div className="avatar avatar-sm">
                  {comment.author?.username?.charAt(0).toUpperCase() || '?'}
                </div>
                <div className="comment-meta">
                  <span className="comment-author">
                    {comment.author?.username || 'Anonymous'}
                  </span>
                  <span className="comment-date">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
              </div>
              <p className="comment-content">{comment.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CommentSection;
