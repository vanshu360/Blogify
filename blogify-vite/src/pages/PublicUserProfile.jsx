import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authAPI, getFileUrl } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, MapPin, Users, UserPlus, UserMinus, ShieldBan, ShieldCheck, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function PublicUserProfile() {
  const { userId } = useParams();
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await authAPI.getPublicProfile(userId);
        setProfile(data);
        // Record profile view
        try { await authAPI.addProfileViewer(userId); } catch (e) { /* ignore */ }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [userId]);

  const isFollowing = profile?.followers?.some(f => {
    const fId = typeof f === 'object' ? f._id : f;
    return fId === authUser?._id;
  });

  const isBlocked = authUser && profile?.blockedUsers?.includes?.(authUser._id);

  const handleFollow = async () => {
    setActionLoading('follow');
    try {
      if (isFollowing) {
        await authAPI.unfollowUser(userId);
        setProfile(prev => ({
          ...prev,
          followers: (prev.followers || []).filter(f => (typeof f === 'object' ? f._id : f) !== authUser._id)
        }));
        toast.success('Unfollowed');
      } else {
        await authAPI.followUser(userId);
        setProfile(prev => ({
          ...prev,
          followers: [...(prev.followers || []), authUser._id]
        }));
        toast.success('Following!');
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Action failed');
    } finally {
      setActionLoading('');
    }
  };

  const handleBlock = async () => {
    setActionLoading('block');
    try {
      if (isBlocked) {
        await authAPI.unblockUser(userId);
        toast.success('User unblocked');
      } else {
        await authAPI.blockUser(userId);
        toast.success('User blocked');
      }
      // Refresh profile
      const { data } = await authAPI.getPublicProfile(userId);
      setProfile(data);
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Action failed');
    } finally {
      setActionLoading('');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return <div className="text-center py-16"><p>User not found</p></div>;
  }

  const coverUrl = profile.coverImage ? getFileUrl(profile.coverImage) : '';
  const avatarUrl = profile.profilePicture ? getFileUrl(profile.profilePicture) : '';
  const isOwnProfile = authUser?._id === userId;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8" data-testid="public-profile-page">
      {/* Cover */}
      <div className="relative h-48 sm:h-64 rounded-xl overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5 mb-16">
        {coverUrl && <img src={coverUrl} alt="Cover" className="w-full h-full object-cover" />}
        <div className="absolute -bottom-12 left-6 sm:left-8">
          <Avatar className="h-24 w-24 border-4 border-background">
            {avatarUrl && <AvatarImage src={avatarUrl} />}
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
              {profile.username?.[0]?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }} data-testid="public-profile-username">
              {profile.username}
            </h1>
            {profile.isVerified && <CheckCircle className="h-5 w-5 text-primary" strokeWidth={1.5} />}
            <Badge variant="secondary" className="text-[10px] uppercase tracking-widest">{profile.accountLevel || 'bronze'}</Badge>
          </div>
          {profile.bio && <p className="text-sm mt-2 max-w-md">{profile.bio}</p>}
          <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
            {profile.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />{profile.location}</span>}
            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" strokeWidth={1.5} />{profile.followers?.length || 0} followers</span>
            <span>{profile.following?.length || 0} following</span>
          </div>
        </div>
        {!isOwnProfile && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={isFollowing ? "outline" : "default"}
              className="gap-1.5"
              onClick={handleFollow}
              disabled={actionLoading === 'follow'}
              data-testid="follow-button"
            >
              {actionLoading === 'follow' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : isFollowing ? <UserMinus className="h-3.5 w-3.5" strokeWidth={1.5} /> : <UserPlus className="h-3.5 w-3.5" strokeWidth={1.5} />}
              {isFollowing ? 'Unfollow' : 'Follow'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={handleBlock}
              disabled={actionLoading === 'block'}
              data-testid="block-button"
            >
              {actionLoading === 'block' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : isBlocked ? <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} /> : <ShieldBan className="h-3.5 w-3.5" strokeWidth={1.5} />}
              {isBlocked ? 'Unblock' : 'Block'}
            </Button>
          </div>
        )}
      </div>

      {/* Posts */}
      <div>
        <h2 className="text-xl font-semibold mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
          Posts ({profile.posts?.length || 0})
        </h2>
        {(!profile.posts || profile.posts.length === 0) ? (
          <div className="text-center py-12 border rounded-lg bg-card">
            <p className="text-muted-foreground">No posts yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {profile.posts.map((post, i) => (
              <Link key={post._id || i} to={`/posts/${post._id}`} className="post-card group rounded-lg border bg-card overflow-hidden" data-testid={`public-profile-post-${i}`}>
                {post.image && (
                  <div className="h-40 overflow-hidden">
                    <img src={getFileUrl(post.image)} alt={post.title} className="w-full h-full object-cover img-zoom" />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="text-lg font-semibold group-hover:text-primary transition-colors mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>{post.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" strokeWidth={1.5} />{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
