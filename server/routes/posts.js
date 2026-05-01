const router = require('express').Router();
const {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
  toggleSave,
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router
  .route('/')
  .get(getPosts)
  .post(protect, upload.single('image'), createPost);

router
  .route('/:id')
  .get(getPost)
  .put(protect, upload.single('image'), updatePost)
  .delete(protect, deletePost);

router.put('/:id/like', protect, toggleLike);
router.put('/:id/save', protect, toggleSave);

module.exports = router;
