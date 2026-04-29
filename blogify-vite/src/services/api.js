import axios from 'axios';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const userAuth = localStorage.getItem('userAuth');
  if (userAuth) {
    try {
      const { token } = JSON.parse(userAuth);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore
    }
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('userAuth');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register' && window.location.pathname !== '/') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Helper to get file URL
export const getFileUrl = (storagePath) => {
  if (!storagePath) return '';
  if (storagePath.startsWith('http')) return storagePath;
  return `${API_URL}/api/files/${storagePath}`;
};

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/users/register', data),
  login: (data) => api.post('/users/login', data),
  getProfile: () => api.get('/users/profile'),
  getPublicProfile: (userId) => api.get(`/users/public-profile/${userId}`),
  updateProfile: (data) => api.put('/users/update-profile', data),
  uploadProfileImage: (formData) => api.put('/users/upload-profile-image', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadCoverImage: (formData) => api.put('/users/upload-cover-image', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  followUser: (userId) => api.put(`/users/following/${userId}`),
  unfollowUser: (userId) => api.put(`/users/unfollowing/${userId}`),
  blockUser: (userId) => api.put(`/users/block/${userId}`),
  unblockUser: (userId) => api.put(`/users/unblock/${userId}`),
  addProfileViewer: (userId) => api.get(`/users/profile-viewer/${userId}`),
  forgotPassword: (data) => api.post('/users/forgot-password', data),
  resetPassword: (token, data) => api.post(`/users/reset-password/${token}`, data),
  sendVerificationEmail: () => api.put('/users/account-verification-email'),
  verifyAccount: (token) => api.get(`/users/account-verification/${token}`),
};

// Post APIs
export const postAPI = {
  getPublicPosts: () => api.get('/posts'),
  getPosts: (params) => api.get('/posts', { params }),
  getPost: (id) => api.get(`/posts/${id}`),
  createPost: (formData) => api.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    params: {
      title: formData.get('title'),
      content: formData.get('content'),
      category: formData.get('category'),
    }
  }),
  updatePost: (id, formData) => api.put(`/posts/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    params: {
      title: formData.get('title'),
      content: formData.get('content'),
      category: formData.get('category'),
    }
  }),
  deletePost: (id) => api.delete(`/posts/${id}`),
  likePost: (id) => api.put(`/posts/likes/${id}`),
  dislikePost: (id) => api.put(`/posts/dislikes/${id}`),
  clapPost: (id) => api.put(`/posts/claps/${id}`),
  schedulePost: (id, data) => api.put(`/posts/schedule/${id}`, data),
  addPostView: (id) => api.put(`/posts/${id}/post-view-count`),
};

// Comment APIs
export const commentAPI = {
  createComment: (data) => api.post('/comments', data),
  getComments: (postId) => api.get(`/comments/${postId}`),
};

// Category APIs
export const categoryAPI = {
  getCategories: () => api.get('/categories'),
  createCategory: (data) => api.post('/categories', data),
};

export default api;
