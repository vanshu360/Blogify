import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, getFileUrl } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Loader2, Upload, Camera } from 'lucide-react';
import { toast } from 'sonner';

export function UploadProfileImage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleSubmit = async () => {
    if (!file) { toast.error('Please select an image'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await authAPI.uploadProfileImage(formData);
      await refreshProfile();
      toast.success('Profile image updated!');
      navigate('/user-profile');
    } catch (e) {
      toast.error('Failed to upload image');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12" data-testid="upload-profile-image-page">
      <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Profile Picture</h1>
      <p className="text-muted-foreground mb-8">Upload a new profile picture</p>
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-muted bg-muted cursor-pointer" onClick={() => fileRef.current?.click()} data-testid="profile-image-preview">
          {preview ? (
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
              <Camera className="h-8 w-8 mb-2" strokeWidth={1.5} />
              <span className="text-xs">Click to select</span>
            </div>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" data-testid="profile-image-input" />
        <div className="flex gap-3">
          <Button onClick={handleSubmit} disabled={loading || !file} className="gap-2" data-testid="upload-profile-image-button">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" strokeWidth={1.5} />}
            Upload
          </Button>
          <Button variant="outline" onClick={() => navigate('/user-profile')} data-testid="cancel-upload-button">Cancel</Button>
        </div>
      </div>
    </div>
  );
}

export function UploadCoverImage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleSubmit = async () => {
    if (!file) { toast.error('Please select an image'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await authAPI.uploadCoverImage(formData);
      await refreshProfile();
      toast.success('Cover image updated!');
      navigate('/user-profile');
    } catch (e) {
      toast.error('Failed to upload image');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12" data-testid="upload-cover-image-page">
      <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Cover Image</h1>
      <p className="text-muted-foreground mb-8">Upload a new cover image</p>
      <div className="space-y-6">
        <div className="relative h-48 rounded-lg overflow-hidden border-2 border-dashed cursor-pointer hover:border-primary/50 transition-colors" onClick={() => fileRef.current?.click()} data-testid="cover-image-preview">
          {preview ? (
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
              <Upload className="h-8 w-8 mb-2" strokeWidth={1.5} />
              <span className="text-sm">Click to select a cover image</span>
            </div>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" data-testid="cover-image-input" />
        <div className="flex gap-3">
          <Button onClick={handleSubmit} disabled={loading || !file} className="gap-2" data-testid="upload-cover-image-button">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" strokeWidth={1.5} />}
            Upload
          </Button>
          <Button variant="outline" onClick={() => navigate('/user-profile')} data-testid="cancel-cover-upload-button">Cancel</Button>
        </div>
      </div>
    </div>
  );
}

export function UpdateProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updateData = {};
      if (username.trim()) updateData.username = username.trim();
      if (email.trim()) updateData.email = email.trim();
      if (bio !== undefined) updateData.bio = bio;
      if (location !== undefined) updateData.location = location;
      await authAPI.updateProfile(updateData);
      await refreshProfile();
      toast.success('Profile updated!');
      navigate('/user-profile');
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to update profile');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12" data-testid="update-profile-page">
      <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Edit Profile</h1>
      <p className="text-muted-foreground mb-8">Update your profile information</p>
      <form onSubmit={handleSubmit} className="space-y-4" data-testid="update-profile-form">
        <div className="space-y-2">
          <label className="text-sm font-medium">Username</label>
          <input value={username} onChange={e => setUsername(e.target.value)} className="w-full h-12 rounded-md border border-input bg-transparent px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" data-testid="update-username-input" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full h-12 rounded-md border border-input bg-transparent px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" data-testid="update-email-input" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Bio</label>
          <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3} placeholder="Tell us about yourself..." className="w-full rounded-md border border-input bg-transparent px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-y" data-testid="update-bio-input" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Location</label>
          <input value={location} onChange={e => setLocation(e.target.value)} placeholder="City, Country" className="w-full h-12 rounded-md border border-input bg-transparent px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" data-testid="update-location-input" />
        </div>
        <div className="flex gap-3 pt-4">
          <Button type="submit" className="px-8 h-12" disabled={loading} data-testid="save-profile-button">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Save Changes
          </Button>
          <Button type="button" variant="outline" className="h-12" onClick={() => navigate('/user-profile')} data-testid="cancel-profile-update">Cancel</Button>
        </div>
      </form>
    </div>
  );
}
