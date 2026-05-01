const router = require('express').Router();
const { register, login, getMe, updateProfile, getUserPosts, getStats, deleteAccount, getSavedPosts } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.get('/my-posts', protect, getUserPosts);
router.get('/saved-posts', protect, getSavedPosts);
router.get('/stats', protect, getStats);
router.delete('/account', protect, deleteAccount);

module.exports = router;
