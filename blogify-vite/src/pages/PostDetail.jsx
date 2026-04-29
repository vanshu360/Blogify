import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postAPI, commentAPI, getFileUrl } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ThumbsUp, ThumbsDown, HandMetal, Eye, Clock, MessageCircle, Pencil, Trash2, Calendar, Share2, Loader2 } from 'lucide-react';

function calculateReadTime(content) {
  if (!content) return 1;
  return Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200));
}

export default function PostDetail() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [clapAnimating, setClapAnimating] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const { data } = await postAPI.getPost(postId);
        setPost(data);
        setComments(data.comments || []);
        // Add view
        try { await postAPI.addPostView(postId); } catch (e) { /* ignore */ }
      } catch (e) {
        console.error('Failed to fetch post:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [postId]);

  const handleLike = async () => {
    try {
      const { data } = await postAPI.likePost(postId);
      setPost(prev => ({
        ...prev,
        likes: Array(data.likes).fill(''),
        dislikes: Array(data.dislikes).fill('')
      }));
    } catch (e) { console.error(e); }
  };

  const handleDislike = async () => {
    try {
      const { data } = await postAPI.dislikePost(postId);
      setPost(prev => ({
        ...prev,
        likes: Array(data.likes).fill(''),
        dislikes: Array(data.dislikes).fill('')
      }));
    } catch (e) { console.error(e); }
  };

  const handleClap = async () => {
    setClapAnimating(true);
    try {
      const { data } = await postAPI.clapPost(postId);
      setPost(prev => ({ ...prev, claps: data.claps }));
    } catch (e) { console.error(e); }
    setTimeout(() => setClapAnimating(false), 300);
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      const { data } = await commentAPI.createComment({ message: commentText, postId });
      setComments(prev => [data, ...prev]);
      setCommentText('');
    } catch (e) { console.error(e); }
    finally { setCommentLoading(false); }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await postAPI.deletePost(postId);
      navigate('/posts');
    } catch (e) { console.error(e); }
    finally { setDeleteLoading(false); }
  };

  const isAuthor = user && post?.author && (
    (typeof post.author === 'object' ? post.author._id : post.author) === user._id
  );

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center" data-testid="post-not-found">
        <h1 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Post Not Found</h1>
        <Link to="/posts"><Button>Back to Posts</Button></Link>
      </div>
    );
  }

  const authorData = typeof post.author === 'object' ? post.author : {};
  const categoryData = typeof post.category === 'object' ? post.category : {};

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8" data-testid="post-detail-page">
      {/* Header */}
      <div className="mb-8">
        {categoryData.name && (
          <Badge variant="secondary" className="uppercase tracking-[0.2em] text-[10px] rounded-full mb-4">
            {categoryData.name}
          </Badge>
        )}
        <h1 className="text-4xl sm:text-5xl tracking-tight leading-tight font-black mb-6" style={{ fontFamily: "'Playfair Display', serif" }} data-testid="post-title">
          {post.title}
        </h1>
        <div className="flex items-center gap-4">
          <Link to={authorData._id ? `/user-public-profile/${authorData._id}` : '#'} className="flex items-center gap-3 group">
            <Avatar className="h-10 w-10">
              {authorData.profilePicture && <AvatarImage src={getFileUrl(authorData.profilePicture)} />}
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                {authorData.username?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium group-hover:text-primary transition-colors">{authorData.username || 'Unknown'}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{new Date(post.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                <span>&#183;</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" strokeWidth={1.5} />{calculateReadTime(post.content)} min read</span>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Post Image */}
      {post.image && (
        <div className="rounded-lg overflow-hidden mb-8 border" data-testid="post-image">
          <img src={getFileUrl(post.image)} alt={post.title} className="w-full h-auto max-h-[500px] object-cover" />
        </div>
      )}

      {/* Content */}
      <div className="prose-content text-foreground mb-8 whitespace-pre-wrap" data-testid="post-content">
        {post.content}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between py-4 border-t border-b mb-8" data-testid="post-actions">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={handleLike} className="gap-1.5 text-sm hover:text-orange-500 hover:bg-orange-500/10" data-testid="like-button">
            <ThumbsUp className="h-4 w-4" strokeWidth={1.5} />{post.likes?.length || 0}
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDislike} className="gap-1.5 text-sm hover:text-rose-500 hover:bg-rose-500/10" data-testid="dislike-button">
            <ThumbsDown className="h-4 w-4" strokeWidth={1.5} />{post.dislikes?.length || 0}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClap}
            className={`gap-1.5 text-sm text-teal-600 dark:text-teal-400 hover:text-teal-500 hover:bg-teal-500/10 ${clapAnimating ? 'clap-animate' : ''}`}
            data-testid="clap-button"
          >
            <HandMetal className="h-4 w-4" strokeWidth={1.5} />{post.claps || 0}
          </Button>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" strokeWidth={1.5} />{post.postViews?.length || 0} views</span>
          <span className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />{comments.length} comments</span>
        </div>
      </div>

      {/* Author Actions */}
      {isAuthor && (
        <div className="flex items-center gap-2 mb-8" data-testid="author-actions">
          <Link to={`/posts/${postId}/update`}>
            <Button variant="outline" size="sm" className="gap-1.5" data-testid="edit-post-button">
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />Edit
            </Button>
          </Link>
          <Link to={`/posts/schedule/${postId}`}>
            <Button variant="outline" size="sm" className="gap-1.5" data-testid="schedule-post-button">
              <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} />Schedule
            </Button>
          </Link>
          <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={() => setDeleteOpen(true)} data-testid="delete-post-button">
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />Delete
          </Button>
        </div>
      )}

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Post</DialogTitle>
            <DialogDescription>This action cannot be undone. Are you sure you want to delete this post?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} data-testid="cancel-delete-button">Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteLoading} data-testid="confirm-delete-button">
              {deleteLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Comments Section */}
      <div data-testid="comments-section">
        <h2 className="text-xl font-semibold mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
          Comments ({comments.length})
        </h2>
        <form onSubmit={handleComment} className="flex gap-3 mb-8" data-testid="comment-form">
          <input
            type="text"
            placeholder="Add a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="flex-1 h-11 rounded-md border border-input bg-transparent px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            data-testid="comment-input"
          />
          <Button type="submit" disabled={commentLoading || !commentText.trim()} className="h-11" data-testid="comment-submit-button">
            {commentLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Post'}
          </Button>
        </form>

        <div className="space-y-6">
          {comments.map((comment, i) => (
            <div key={comment._id || i} className="flex gap-3" data-testid={`comment-${i}`}>
              <Avatar className="h-8 w-8 shrink-0">
                {comment.author?.profilePicture && <AvatarImage src={getFileUrl(comment.author.profilePicture)} />}
                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                  {comment.author?.username?.[0]?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">{comment.author?.username || 'Unknown'}</span>
                  <span className="text-xs text-muted-foreground">
                    {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : ''}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{comment.message}</p>
              </div>
            </div>
          ))}
          {comments.length === 0 && (
            <p className="text-center text-muted-foreground text-sm py-8">No comments yet. Be the first to share your thoughts!</p>
          )}
        </div>
      </div>
    </div>
  );
}
