import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { postAPI, categoryAPI, getFileUrl } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Clock, ThumbsUp, MessageCircle, Eye, ChevronLeft, ChevronRight, Loader2, BookOpen } from 'lucide-react';

const PLACEHOLDER_IMGS = [
  "https://images.unsplash.com/photo-1764923067178-e935ce6a1f73?crop=entropy&cs=srgb&fm=jpg&w=940&q=85",
  "https://images.pexels.com/photos/13356940/pexels-photo-13356940.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.pexels.com/photos/1441588/pexels-photo-1441588.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.unsplash.com/photo-1752854051658-e2223128ff25?crop=entropy&cs=srgb&fm=jpg&w=940&q=85",
];

const CATEGORY_COLORS = [
  'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
];

function getCatColor(name) {
  if (!name) return CATEGORY_COLORS[0];
  return CATEGORY_COLORS[name.charCodeAt(0) % CATEGORY_COLORS.length];
}

function calculateReadTime(content) {
  if (!content) return 1;
  return Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200));
}

function truncate(text, maxLen = 160) {
  if (!text || text.length <= maxLen) return text;
  return text.substring(0, maxLen) + '...';
}

export default function PostFeed() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (searchTerm) params.searchTerm = searchTerm;
      if (selectedCategory) params.category = selectedCategory;
      const { data } = await postAPI.getPosts(params);
      setPosts(data.posts || []);
      setTotalPages(data.totalPages || 1);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, searchTerm, selectedCategory]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);
  useEffect(() => {
    categoryAPI.getCategories().then(({ data }) => setCategories(data)).catch(console.error);
  }, []);

  const handleSearch = (e) => { e.preventDefault(); setSearchTerm(searchInput); setPage(1); };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="post-feed-page">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl tracking-tight font-bold mb-2" data-testid="feed-title">
          Explore Stories
        </h1>
        <p className="text-muted-foreground">Discover what the community is writing about</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8" data-testid="feed-filters">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
            <Input placeholder="Search posts..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} className="pl-10 h-11 rounded-xl" data-testid="search-input" />
          </div>
          <Button type="submit" variant="secondary" className="h-11 rounded-xl px-5" data-testid="search-button">Search</Button>
        </form>
        <Select value={selectedCategory} onValueChange={(v) => { setSelectedCategory(v === 'all' ? '' : v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-52 h-11 rounded-xl" data-testid="category-filter">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat._id} value={cat._id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Posts */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border bg-card stat-glow" data-testid="no-posts-found">
          <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" strokeWidth={1.5} />
          <p className="text-lg font-medium mb-2">No posts found</p>
          <p className="text-muted-foreground text-sm mb-6">Try a different search or create something new</p>
          <Link to="/add-post"><Button className="rounded-full px-6" data-testid="create-post-cta">Create a Post</Button></Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6" data-testid="posts-list">
          {posts.map((post, index) => {
            const catName = typeof post.category === 'object' ? post.category?.name : '';
            const authorName = post.author?.username || 'Unknown';
            const authorInitial = authorName[0]?.toUpperCase() || 'U';
            const imgSrc = post.image ? getFileUrl(post.image) : PLACEHOLDER_IMGS[index % PLACEHOLDER_IMGS.length];

            return (
              <Link
                key={post._id}
                to={`/posts/${post._id}`}
                className="post-card featured-glow group flex flex-col sm:flex-row gap-0 rounded-xl border bg-card overflow-hidden animate-fade-up"
                style={{ animationDelay: `${index * 50}ms` }}
                data-testid={`feed-post-${index}`}
              >
                {/* Image */}
                <div className="sm:w-72 h-52 sm:h-auto shrink-0 overflow-hidden relative">
                  <img src={imgSrc} alt={post.title} className="w-full h-full object-cover img-zoom" onError={(e) => { e.target.src = PLACEHOLDER_IMGS[index % PLACEHOLDER_IMGS.length]; }} />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/10 sm:block hidden" />
                  {catName && (
                    <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-[0.15em] rounded-full px-2.5 py-1 ${getCatColor(catName)}`}>
                      {catName}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" strokeWidth={1.5} />{calculateReadTime(post.content)} min read</span>
                      <span className="text-border">|</span>
                      <span>{post.createdAt ? new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug mb-2 group-hover:text-primary transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">
                      {truncate(post.content)}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-border/50">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-[11px] font-bold text-primary">
                        {authorInitial}
                      </div>
                      <span className="text-sm font-medium">{authorName}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5" strokeWidth={1.5} />{post.likes?.length || 0}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />{post.comments?.length || 0}</span>
                      <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" strokeWidth={1.5} />{post.postViews?.length || 0}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-12" data-testid="pagination">
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} data-testid="prev-page-button">
            <ChevronLeft className="h-4 w-4 mr-1" strokeWidth={1.5} />Previous
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-full text-sm font-medium transition-colors ${p === page ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25' : 'hover:bg-accent text-muted-foreground'}`}
              >
                {p}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} data-testid="next-page-button">
            Next<ChevronRight className="h-4 w-4 ml-1" strokeWidth={1.5} />
          </Button>
        </div>
      )}
    </div>
  );
}
