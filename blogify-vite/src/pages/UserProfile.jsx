import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI, getFileUrl } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Loader2, Settings, Camera, Image as ImageIcon, Shield, MapPin, Users, Eye, Clock, PenLine, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function UserProfile() {
  const { user: authUser, refreshProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await authAPI.getProfile();
        setProfile(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSendVerification = async () => {
    setVerifyLoading(true);
    try {
      const { data } = await authAPI.sendVerificationEmail();
      toast.success('Verification email sent!');
      if (data.verifyToken) {
        navigate(`/verify-account/${data.verifyToken}`);
      }
    } catch (e) {
      toast.error('Failed to send verification email');
    } finally {
      setVerifyLoading(false);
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
    return <div className="text-center py-16"><p>Failed to load profile</p></div>;
  }

  const coverUrl = profile.coverImage ? getFileUrl(profile.coverImage) : '';
  const avatarUrl = profile.profilePicture ? getFileUrl(profile.profilePicture) : '';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8" data-testid="user-profile-page">
      {/* Cover Image */}
      <div className="relative h-48 sm:h-64 rounded-xl overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5 mb-16" data-testid="cover-image-section">
        {coverUrl && <img src={coverUrl} alt="Cover" className="w-full h-full object-cover" />}
        <Link to="/upload-cover-image" className="absolute bottom-3 right-3">
          <Button variant="secondary" size="sm" className="gap-1.5 text-xs" data-testid="change-cover-button">
            <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.5} />Change Cover
          </Button>
        </Link>
        {/* Avatar */}
        <div className="absolute -bottom-12 left-6 sm:left-8">
          <div className="relative">
            <Avatar className="h-24 w-24 border-4 border-background" data-testid="profile-avatar">
              {avatarUrl && <AvatarImage src={avatarUrl} />}
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                {profile.username?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <Link to="/upload-profile-image" className="absolute bottom-0 right-0">
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors" data-testid="change-avatar-button">
                <Camera className="h-4 w-4 text-primary-foreground" strokeWidth={1.5} />
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Profile Info */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }} data-testid="profile-username">
              {profile.username}
            </h1>
            {profile.isVerified && <CheckCircle className="h-5 w-5 text-primary" strokeWidth={1.5} />}
            <Badge variant="secondary" className="text-[10px] uppercase tracking-widest">
              {profile.accountLevel || 'bronze'}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{profile.email}</p>
          {profile.bio && <p className="text-sm mt-2 max-w-md">{profile.bio}</p>}
          <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
            {profile.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />{profile.location}</span>}
            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" strokeWidth={1.5} />{profile.followers?.length || 0} followers</span>
            <span>{profile.following?.length || 0} following</span>
          </div>
        </div>
        <div className="flex gap-2">
          {!profile.isVerified && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={handleSendVerification} disabled={verifyLoading} data-testid="verify-account-button">
              {verifyLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Shield className="h-3.5 w-3.5" strokeWidth={1.5} />}
              Verify Account
            </Button>
          )}
          <Link to="/update-profile">
            <Button variant="outline" size="sm" className="gap-1.5" data-testid="edit-profile-button">
              <Settings className="h-3.5 w-3.5" strokeWidth={1.5} />Edit Profile
            </Button>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="posts" className="w-full" data-testid="profile-tabs">
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 gap-6">
          <TabsTrigger value="posts" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-3" data-testid="tab-posts">
            Posts ({profile.posts?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="followers" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-3" data-testid="tab-followers">
            Followers ({profile.followers?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="following" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-3" data-testid="tab-following">
            Following ({profile.following?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="viewers" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-3" data-testid="tab-viewers">
            Viewers ({profile.profileViewers?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="pt-6">
          {(!profile.posts || profile.posts.length === 0) ? (
            <div className="text-center py-12 border rounded-lg bg-card" data-testid="no-posts">
              <PenLine className="h-8 w-8 mx-auto text-muted-foreground mb-3" strokeWidth={1.5} />
              <p className="text-muted-foreground mb-3">No posts yet</p>
              <Link to="/add-post"><Button size="sm">Write Your First Post</Button></Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {profile.posts.map((post, i) => (
                <Link key={post._id || i} to={`/posts/${post._id}`} className="post-card group rounded-lg border bg-card overflow-hidden" data-testid={`profile-post-${i}`}>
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
        </TabsContent>

        <TabsContent value="followers" className="pt-6">
          <UserList users={profile.followers || []} emptyMessage="No followers yet" testPrefix="follower" />
        </TabsContent>

        <TabsContent value="following" className="pt-6">
          <UserList users={profile.following || []} emptyMessage="Not following anyone yet" testPrefix="following" />
        </TabsContent>

        <TabsContent value="viewers" className="pt-6">
          <div className="text-center py-12 border rounded-lg bg-card">
            <Eye className="h-8 w-8 mx-auto text-muted-foreground mb-3" strokeWidth={1.5} />
            <p className="text-muted-foreground">{profile.profileViewers?.length || 0} profile views</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function UserList({ users, emptyMessage, testPrefix }) {
  if (!users || users.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg bg-card">
        <Users className="h-8 w-8 mx-auto text-muted-foreground mb-3" strokeWidth={1.5} />
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {users.map((u, i) => (
        <Link key={u._id || i} to={`/user-public-profile/${u._id}`} className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors" data-testid={`${testPrefix}-${i}`}>
          <Avatar className="h-10 w-10">
            {u.profilePicture && <AvatarImage src={getFileUrl(u.profilePicture)} />}
            <AvatarFallback className="bg-primary/10 text-primary text-sm">{u.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{u.username || 'Unknown'}</p>
            <p className="text-xs text-muted-foreground">{u.email || ''}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
