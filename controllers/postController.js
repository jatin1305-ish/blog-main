const Post = require('../models/Post');

// CREATE a new post (supports draft/schedule/tags/category)
exports.createPost = async (req, res) => {
  try {
    const post = new Post({
      ...req.body,
      author: req.user.id,
      status: req.body.status || "published",
      scheduledFor: req.body.status === "scheduled" ? req.body.scheduledFor : null,
    });
    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ msg: "Failed to create post.", error: err.message });
  }
};

// GET POSTS (supports tag/category/status/hidden filters)
exports.getPosts = async (req, res) => {
  try {
    const query = {};
    if (req.query.author) query.author = req.query.author;

    // Only published & not hidden posts for non-admin/public (and not drafts/scheduled for author dashboard/home)
    if (!req.user || req.user.role !== "admin") {
      query.hidden = false;
      query.status = 'published';
    }

    if (req.query.tag) query.tags = req.query.tag;
    if (req.query.category) query.category = req.query.category;
    if (req.query.status) query.status = req.query.status; // For dashboard filtering

    const posts = await Post.find(query)
      .populate({ path: "author", select: "name _id profilePic followers" })
      .populate({ path: "comments.user", select: "name _id" })
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ msg: "Failed to get posts", error: error.message });
  }
};

// LIKE / UNLIKE post
exports.likePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  const alreadyLiked = post.likes.includes(req.user.id);

  if (alreadyLiked) {
    post.likes = post.likes.filter(uid => uid.toString() !== req.user.id);
  } else {
    post.likes.push(req.user.id);
  }
  await post.save();
  res.json({ likes: post.likes.length });
};

// COMMENT on post
exports.commentOnPost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  post.comments.push({ user: req.user.id, content: req.body.content });
  await post.save();
  await post.populate("comments.user", "name _id");
  res.json(post.comments);
};

// EDIT post (supports tags/category/status/scheduledFor)
exports.editPost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post.author.equals(req.user.id)) {
    return res.status(403).json({ msg: "Only the author can edit this post." });
  }
  post.title = req.body.title ?? post.title;
  post.content = req.body.content ?? post.content;
  post.tags = req.body.tags ?? post.tags;
  post.category = req.body.category ?? post.category;
  post.status = req.body.status || post.status;
  post.scheduledFor = req.body.scheduledFor !== undefined ? req.body.scheduledFor : post.scheduledFor;
  await post.save();
  res.json(post);
};

// DELETE post (admin or author only)
exports.deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ msg: "Post not found" });

  if (req.user.role !== 'admin' && !post.author.equals(req.user.id)) {
    return res.status(403).json({ msg: "Only the author or admin can delete this post." });
  }
  await Post.deleteOne({ _id: post._id });
  res.json({ msg: "Post deleted" });
};

// TOGGLE HIDE/UNHIDE (admin only)
exports.toggleHide = async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { hidden: req.body.hidden },
      { new: true }
    );
    if (!post) return res.status(404).json({ msg: "Post not found" });
    res.json({ msg: post.hidden ? "Post hidden" : "Post unhidden", post });
  } catch (error) {
    res.status(500).json({ msg: "Failed to update post visibility", error: error.message });
  }
};
