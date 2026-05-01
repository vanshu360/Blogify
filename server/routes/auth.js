const router = require('express').Router();
const { register, login, getMe, updateProfile, getUserPosts, getStats, deleteAccount } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.get('/my-posts', protect, getUserPosts);
router.get('/stats', protect, getStats);
router.delete('/account', protect, deleteAccount);

module.exports = router;
