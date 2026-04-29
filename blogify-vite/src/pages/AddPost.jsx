import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { postAPI, categoryAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, ImagePlus, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function AddPost() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await categoryAPI.getCategories();
        setCategories(data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchCategories();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !category || !image) {
      toast.error('Please fill in all fields and select an image');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('category', category);
      formData.append('file', image);
      const { data } = await postAPI.createPost(formData);
      toast.success('Post created successfully!');
      navigate(`/posts/${data._id}`);
    } catch (err) {
      const detail = err.response?.data?.detail;
      toast.error(typeof detail === 'string' ? detail : 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8" data-testid="add-post-page">
      <div className="mb-8">
        <Badge variant="outline" className="mb-3 rounded-full px-3 py-0.5 text-xs font-semibold tracking-wide text-primary border-primary/30">
          New Story
        </Badge>
        <h1 className="text-3xl sm:text-4xl tracking-tight font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }} data-testid="add-post-title">
          Create New Post
        </h1>
        <p className="text-muted-foreground">Share your story with the world</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" data-testid="add-post-form">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="Your post title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="h-12 text-lg"
            data-testid="post-title-input"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={setCategory} required>
            <SelectTrigger className="h-12" data-testid="post-category-select">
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
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 rounded-full"
                onClick={() => { setImage(null); setImagePreview(''); }}
                data-testid="remove-image-button"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <label
              className="flex flex-col items-center justify-center h-48 rounded-lg border-2 border-dashed cursor-pointer hover:border-primary/50 transition-colors"
              data-testid="image-upload-area"
            >
              <ImagePlus className="h-8 w-8 text-muted-foreground mb-2" strokeWidth={1.5} />
              <span className="text-sm text-muted-foreground">Click to upload an image</span>
              <span className="text-xs text-muted-foreground mt-1">JPG, PNG, WebP up to 10MB</span>
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" data-testid="image-file-input" />
            </label>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="content">Content</Label>
          <textarea
            id="content"
            placeholder="Write your story..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={16}
            className="w-full rounded-md border border-input bg-transparent px-4 py-3 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring resize-y"
            data-testid="post-content-textarea"
          />
        </div>

        <div className="flex items-center gap-3 pt-4">
          <Button type="submit" className="px-8 h-12 rounded-xl shadow-md shadow-primary/20" disabled={loading} data-testid="publish-post-button">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Publish Post
          </Button>
          <Button type="button" variant="outline" className="h-12 rounded-xl" onClick={() => navigate(-1)} data-testid="cancel-post-button">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
