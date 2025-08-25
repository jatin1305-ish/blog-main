const router = require('express').Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Admin: Get all users
router.get('/', protect, adminOnly, async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// Admin: Block/unblock users
router.patch('/:id/block', protect, adminOnly, async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { blocked: true });
  res.json({ success: true });
});
router.patch('/:id/unblock', protect, adminOnly, async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { blocked: false });
  res.json({ success: true });
});

// Get logged-in user info (for following)
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user.id)
    .populate('following', '_id')
    .select('_id name following');
  res.json({
    _id: user._id,
    name: user.name,
    following: (user.following || []).map(f => f._id.toString()),
  });
});

// Public user profile
router.get('/profile/:id', async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('name email profilePic bio followers');
  if (!user) return res.status(404).json({ msg: 'User not found' });
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    profilePic: user.profilePic,
    bio: user.bio,
    followers: user.followers || [],
  });
});

// Update own profile
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: "User not found" });
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    if (req.body.profilePic) user.profilePic = req.body.profilePic;
    if (typeof req.body.notification === "boolean") user.notification = req.body.notification;
    user.bio = req.body.bio ?? user.bio;
    await user.save();
    await user.populate("followers", "name");
    await user.populate("following", "_id");
    res.json({
      name: user.name,
      email: user.email,
      profilePic: user.profilePic,
      notification: user.notification,
      bio: user.bio,
      role: user.role,
      followers: (user.followers || []).map(f => f.name ? { _id: f._id, name: f.name } : f),
      following: (user.following || []).map(f => f._id?.toString ? f._id.toString() : f.toString())
    });
  } catch (err) {
    res.status(500).json({ msg: "Profile update failed" });
  }
});

// === FOLLOW/UNFOLLOW ===
router.post('/follow/:id', protect, async (req, res) => {
  if (req.user.id === req.params.id)
    return res.status(400).json({ msg: "Cannot follow yourself" });
  const target = await User.findById(req.params.id);
  const follower = await User.findById(req.user.id);
  if (!target || !follower) return res.status(404).json({ msg: "User not found" });
  if (!target.followers.includes(follower._id)) {
    target.followers.push(follower._id);
    await target.save();
  }
  if (!follower.following.includes(target._id)) {
    follower.following.push(target._id);
    await follower.save();
  }
  res.json({ success: true });
});
router.post('/unfollow/:id', protect, async (req, res) => {
  const target = await User.findById(req.params.id);
  const follower = await User.findById(req.user.id);
  if (!target || !follower) return res.status(404).json({ msg: "User not found" });
  target.followers = target.followers.filter(f => f.toString() !== follower._id.toString());
  await target.save();
  follower.following = follower.following.filter(id => id.toString() !== target._id.toString());
  await follower.save();
  res.json({ success: true });
});

module.exports = router;
