const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  createPost,
  getPosts,
  likePost,
  commentOnPost,
  editPost,
  deletePost,
  toggleHide
} = require('../controllers/postController');

// CRUD
router.post('/', protect, createPost);
router.get('/', getPosts);
router.post('/:id/like', protect, likePost);
router.post('/:id/comment', protect, commentOnPost);
router.put('/:id', protect, editPost);
router.delete('/:id', protect, deletePost);

// Hide/Unhide post (admin only)
router.patch('/:id/hide', protect, adminOnly, toggleHide);

module.exports = router;
