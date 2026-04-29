import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postAPI, getFileUrl } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, Clock, ChevronRight, Sparkles, BookOpen, Users, PenLine } from 'lucide-react';

const HERO_IMG = "https://images.unsplash.com/photo-1755119114992-2b136a894358?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTF8MHwxfHNlYXJjaHw0fHxibG9nJTIwcG9zdCUyMGNvdmVyJTIwbW9kZXJuJTIwbGlmZXN0eWxlJTIwbmF0dXJlJTIwY2l0eXxlbnwwfHx8fDE3NzQ3OTY0MDd8MA&ixlib=rb-4.1.0&q=85";

const PLACEHOLDER_IMGS = [
  "https://images.unsplash.com/photo-1764923067178-e935ce6a1f73?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTF8MHwxfHNlYXJjaHwxfHxibG9nJTIwcG9zdCUyMGNvdmVyJTIwbW9kZXJuJTIwbGlmZXN0eWxlJTIwbmF0dXJlJTIwY2l0eXxlbnwwfHx8fDE3NzQ3OTY0MDd8MA&ixlib=rb-4.1.0&q=85",
  "https://images.pexels.com/photos/13356940/pexels-photo-13356940.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.pexels.com/photos/1441588/pexels-photo-1441588.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.unsplash.com/photo-1752854051658-e2223128ff25?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTF8MHwxfHNlYXJjaHwyfHxibG9nJTIwcG9zdCUyMGNvdmVyJTIwbW9kZXJuJTIwbGlmZXN0eWxlJTIwbmF0dXJlJTIwY2l0eXxlbnwwfHx8fDE3NzQ3OTY0MDd8MA&ixlib=rb-4.1.0&q=85",
];

const CATEGORY_COLORS = [
  'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
];

function getCatColor(name) {
  if (!name) return CATEGORY_COLORS[0];
  const idx = name.charCodeAt(0) % CATEGORY_COLORS.length;
  return CATEGORY_COLORS[idx];
}

function calculateReadTime(content) {
  if (!content) return 1;
  return Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200));
}

function truncate(text, maxLen = 120) {
  if (!text || text.length <= maxLen) return text;
  return text.substring(0, maxLen) + '...';
}

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    postAPI.getPublicPosts().then(({ data }) => setPosts(data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden grain" data-testid="hero-section">
        <div className="hero-gradient absolute inset-0" />
        <div className="orb-1" /><div className="orb-2" /><div className="orb-3" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-20 sm:py-28">
            {/* Left: Copy */}
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide mb-6 border border-primary/20">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                Welcome to Blogify
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-[1.05] font-black mb-6" data-testid="hero-title">
                Stories that{' '}
                <span className="gradient-text">inspire</span>,
                <br />ideas that matter.
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-10 max-w-lg">
                A modern publishing platform where writers and readers connect. Share your thoughts, discover new perspectives, and join a vibrant community.
              </p>
              <div className="flex flex-wrap gap-4">
                {isAuthenticated ? (
                  <>
                    <Link to="/posts" data-testid="hero-explore-btn">
                      <Button size="lg" className="gap-2 px-8 h-12 text-base rounded-full shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow">
                        Explore Posts <ArrowRight className="h-4 w-4" strokeWidth={2} />
                      </Button>
                    </Link>
                    <Link to="/add-post" data-testid="hero-write-btn">
                      <Button size="lg" variant="outline" className="gap-2 px-8 h-12 text-base rounded-full">
                        <PenLine className="h-4 w-4" strokeWidth={1.5} />Start Writing
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" data-testid="hero-register-btn">
                      <Button size="lg" className="gap-2 px-8 h-12 text-base rounded-full shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow">
                        Get Started Free <ArrowRight className="h-4 w-4" strokeWidth={2} />
                      </Button>
                    </Link>
                    <Link to="/login" data-testid="hero-login-btn">
                      <Button size="lg" variant="outline" className="px-8 h-12 text-base rounded-full">Sign In</Button>
                    </Link>
                  </>
                )}
              </div>

              {/* Stats strip */}
              <div className="flex items-center gap-8 mt-12 pt-8 border-t border-border/50">
                {[
                  { icon: BookOpen, label: 'Stories Published', value: '2.4k+' },
                  { icon: Users, label: 'Active Writers', value: '850+' },
                  { icon: PenLine, label: 'Words Written', value: '1.2M+' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl stat-glow flex items-center justify-center">
                      <Icon className="h-5 w-5 text-primary" strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="text-lg font-bold leading-tight">{value}</p>
                      <p className="text-xs text-muted-foreground">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Hero Image Collage */}
            <div className="hidden lg:block relative animate-fade-up" style={{ animationDelay: '200ms' }}>
              <div className="relative w-full aspect-[4/3]">
                {/* Main image */}
                <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl border border-border/50">
                  <img src={HERO_IMG} alt="Creative community" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                </div>
                {/* Floating smaller card */}
                <div className="absolute -bottom-6 -left-6 w-48 h-32 rounded-xl overflow-hidden shadow-xl border-2 border-background animate-fade-up" style={{ animationDelay: '500ms' }}>
                  <img src={PLACEHOLDER_IMGS[0]} alt="City park" className="w-full h-full object-cover" />
                </div>
                {/* Floating badge */}
                <div className="absolute -top-4 -right-4 px-4 py-2.5 rounded-xl bg-card shadow-lg border border-border/50 animate-fade-up flex items-center gap-2" style={{ animationDelay: '700ms' }}>
                  <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-emerald-500" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Trending Now</p>
                    <p className="text-[10px] text-muted-foreground">128 new stories today</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== LATEST POSTS ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20" data-testid="latest-posts-section">
        <div className="flex items-end justify-between mb-12">
          <div>
            <Badge variant="outline" className="mb-3 rounded-full px-3 py-0.5 text-xs font-semibold tracking-wide text-primary border-primary/30">
              Latest
            </Badge>
            <h2 className="text-3xl sm:text-4xl tracking-tight leading-tight font-bold">
              Fresh from the community
            </h2>
          </div>
          {isAuthenticated && (
            <Link to="/posts" className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4" data-testid="view-all-posts-link">
              View all <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-xl border bg-card overflow-hidden animate-pulse">
                <div className="h-44 bg-muted" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-muted rounded w-1/4" />
                  <div className="h-5 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border bg-card stat-glow" data-testid="no-posts-message">
            <BookOpen className="h-12 w-12 mx-auto text-primary/40 mb-4" strokeWidth={1.5} />
            <p className="text-lg font-medium mb-2">No stories yet</p>
            <p className="text-muted-foreground text-sm mb-6">Be the first to share something amazing!</p>
            {isAuthenticated ? (
              <Link to="/add-post"><Button className="rounded-full px-6">Create Your First Post</Button></Link>
            ) : (
              <Link to="/register"><Button className="rounded-full px-6">Join Blogify</Button></Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {posts.map((post, index) => {
              const catName = typeof post.category === 'object' ? post.category?.name : '';
              const authorName = typeof post.author === 'object' ? post.author?.username : 'Unknown';
              const imgSrc = post.image ? getFileUrl(post.image) : PLACEHOLDER_IMGS[index % PLACEHOLDER_IMGS.length];

              return (
                <Link
                  key={post._id}
                  to={isAuthenticated ? `/posts/${post._id}` : '/login'}
                  className="post-card featured-glow group rounded-xl border bg-card overflow-hidden animate-fade-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                  data-testid={`post-card-${index}`}
                >
                  <div className="relative h-44 overflow-hidden">
                    <img src={imgSrc} alt={post.title} className="w-full h-full object-cover img-zoom" onError={(e) => { e.target.src = PLACEHOLDER_IMGS[(index + 1) % PLACEHOLDER_IMGS.length]; }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    {catName && (
                      <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-[0.15em] rounded-full px-2.5 py-1 ${getCatColor(catName)}`}>
                        {catName}
                      </span>
                    )}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <span className="text-white text-xs font-medium drop-shadow">{authorName}</span>
                      <span className="text-white/80 text-[10px] flex items-center gap-1 drop-shadow">
                        <Clock className="h-2.5 w-2.5" />{calculateReadTime(post.content)} min
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-semibold tracking-tight leading-snug mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {truncate(post.content, 80)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ===== FEATURES STRIP ===== */}
      <section className="border-y bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: PenLine, title: 'Write Freely', desc: 'Rich editing tools to craft your stories beautifully. No limits, no distractions.', color: 'text-orange-500 bg-orange-500/10' },
              { icon: Users, title: 'Build Community', desc: 'Follow your favorite writers, comment, clap, and engage with ideas that move you.', color: 'text-teal-500 bg-teal-500/10' },
              { icon: Sparkles, title: 'Get Discovered', desc: 'Our feed algorithm helps readers find your work. Schedule posts for maximum impact.', color: 'text-amber-500 bg-amber-500/10' },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="flex gap-4 items-start p-6 rounded-xl hover:bg-accent/50 transition-colors">
                <div className={`h-11 w-11 rounded-xl ${color} flex items-center justify-center shrink-0`}>
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-base font-semibold mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      {!isAuthenticated && (
        <section className="relative overflow-hidden grain" data-testid="cta-section">
          <div className="hero-gradient absolute inset-0" />
          <div className="orb-1" style={{ opacity: 0.5 }} />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center relative z-10">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl tracking-tight font-bold mb-5">
              Ready to share <span className="gradient-text">your story</span>?
            </h2>
            <p className="text-muted-foreground mb-10 max-w-md mx-auto text-base">
              Join a growing community of writers, thinkers, and creators on Blogify.
            </p>
            <Link to="/register" data-testid="cta-register-btn">
              <Button size="lg" className="px-10 h-12 text-base rounded-full shadow-lg shadow-primary/25">
                Create Free Account <ArrowRight className="h-4 w-4 ml-2" strokeWidth={2} />
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <BookOpen className="h-3 w-3 text-primary-foreground" strokeWidth={2} />
            </div>
            <span className="text-sm font-semibold">Blogify</span>
          </div>
          <p className="text-xs text-muted-foreground">Built with passion for writers everywhere.</p>
        </div>
      </footer>
    </div>
  );
}
