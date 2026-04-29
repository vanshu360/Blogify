import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postAPI, categoryAPI, getFileUrl } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, ImagePlus, X } from 'lucide-react';
import { toast } from 'sonner';

export default function UpdatePost() {
  const { postId } = useParams();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, catRes] = await Promise.all([
          postAPI.getPost(postId),
          categoryAPI.getCategories(),
        ]);
        const post = postRes.data;
        setTitle(post.title || '');
        setContent(post.content || '');
        setCategory(typeof post.category === 'object' ? post.category._id : post.category || '');
        if (post.image) setImagePreview(getFileUrl(post.image));
        setCategories(catRes.data);
      } catch (e) {
        console.error(e);
        toast.error('Failed to load post');
      } finally {
        setFetching(false);
      }
    };
    fetchData();
  }, [postId]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !category) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('category', category);
      if (image) formData.append('file', image);
      await postAPI.updatePost(postId, formData);
      toast.success('Post updated!');
      navigate(`/posts/${postId}`);
    } catch (err) {
      const detail = err.response?.data?.detail;
      toast.error(typeof detail === 'string' ? detail : 'Failed to update post');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8" data-testid="update-post-page">
      <h1 className="text-3xl sm:text-4xl tracking-tight font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }} data-testid="update-post-title">
        Edit Post
      </h1>
      <p className="text-muted-foreground mb-8">Update your story</p>

      <form onSubmit={handleSubmit} className="space-y-6" data-testid="update-post-form">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required className="h-12 text-lg" data-testid="update-title-input" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-12" data-testid="update-category-select">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat._id} value={cat._id}>{cat.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Cover Image</Label>
          {imagePreview ? (
            <div className="relative rounded-lg overflow-hidden border">
              <img src={imagePreview} alt="Preview" className="w-full h-64 object-cover" />
              <Button type="button" variant="secondary" size="icon" className="absolute top-2 right-2 h-8 w-8 rounded-full" onClick={() => { setImage(null); setImagePreview(''); }} data-testid="update-remove-image">
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center h-48 rounded-lg border-2 border-dashed cursor-pointer hover:border-primary/50 transition-colors" data-testid="update-image-upload">
              <ImagePlus className="h-8 w-8 text-muted-foreground mb-2" strokeWidth={1.5} />
              <span className="text-sm text-muted-foreground">Click to upload an image</span>
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="content">Content</Label>
          <textarea id="content" value={content} onChange={(e) => setContent(e.target.value)} required rows={16} className="w-full rounded-md border border-input bg-transparent px-4 py-3 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring resize-y" data-testid="update-content-textarea" />
        </div>

        <div className="flex items-center gap-3 pt-4">
          <Button type="submit" className="px-8 h-12" disabled={loading} data-testid="update-post-submit">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Update Post
          </Button>
          <Button type="button" variant="outline" className="h-12" onClick={() => navigate(-1)} data-testid="update-post-cancel">Cancel</Button>
        </div>
      </form>
    </div>
  );
}
