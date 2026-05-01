import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { postAPI } from '../services/api';
import './PostFormPage.css';

const CATEGORIES = [
  'General',
  'Technology',
  'Programming',
  'Design',
  'Lifestyle',
  'Education',
  'Science',
  'Business',
  'Health',
  'Travel',
  'Food',
  'Entertainment',
  'Sports',
  'Opinion',
];

function CreatePostPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        return setError('Image must be under 5MB');
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview('');
  };

  const handleSubmit = async (e, postStatus = 'published') => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      return setError('Title and content are required');
    }

    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('content', content.trim());
    formData.append('category', category);
    formData.append('status', postStatus);
    if (image) formData.append('image', image);

    try {
      const { data } = await postAPI.createPost(formData);
      if (postStatus === 'draft') {
        navigate('/dashboard');
      } else {
        navigate(`/post/${data._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-form-page">
      <div className="container post-form-container animate-fade-in-up">
        <h1 className="post-form-title">Create a New Post</h1>
        <p className="post-form-subtitle">Share your thoughts with the world</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="post-form" id="create-post-form">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              className="form-input"
              placeholder="Give your post a compelling title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={200}
            />
            <span className="char-count">{title.length}/200</span>
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Cover Image</label>
            <div className="image-upload-area">
              {imagePreview ? (
                <div className="image-preview">
                  <img src={imagePreview} alt="Preview" />
                  <button
                    type="button"
                    className="image-remove-btn"
                    onClick={removeImage}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <label className="image-upload-label" htmlFor="image-input">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <span>Click to upload an image</span>
                  <span className="upload-hint">JPEG, PNG, GIF, WebP — Max 5MB</span>
                </label>
              )}
              <input
                type="file"
                id="image-input"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleImageChange}
                hidden
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              className="form-textarea post-content-input"
              placeholder="Write your article here... Use line breaks for paragraphs."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={12}
            />
          </div>

          <div className="post-form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={(e) => handleSubmit(e, 'draft')}
              disabled={loading}
              id="save-draft-btn"
            >
              📄 Save as Draft
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              id="publish-btn"
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Publishing...
                </>
              ) : (
                '🚀 Publish Post'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePostPage;
