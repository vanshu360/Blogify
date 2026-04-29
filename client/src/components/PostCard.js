import { Link } from 'react-router-dom';
import { getImageUrl } from '../services/api';
import './PostCard.css';

function PostCard({ post, index }) {
  const excerpt =
    post.content.length > 150
      ? post.content.substring(0, 150) + '...'
      : post.content;

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link
      to={`/post/${post._id}`}
      className="post-card card animate-fade-in-up"
      style={{ animationDelay: `${index * 0.08}s` }}
      id={`post-card-${post._id}`}
    >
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
        <div className="post-card-footer">
          <div className="post-card-author">
            <div className="avatar avatar-sm">
              {post.author?.username?.charAt(0).toUpperCase() || '?'}
            </div>
            <span>{post.author?.username || 'Anonymous'}</span>
          </div>
          <div className="post-card-stats">
            <span className="stat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {post.likes?.length || 0}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default PostCard;
