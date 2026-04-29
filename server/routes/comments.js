const router = require('express').Router();
const { addComment, getComments } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

router
  .route('/:postId/comments')
  .get(getComments)
  .post(protect, addComment);

module.exports = router;
