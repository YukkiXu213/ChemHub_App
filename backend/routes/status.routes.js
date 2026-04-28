const express = require('express');
const { Status } = require('../models');
const authMiddleware = require('../authMiddleware');
const router = express.Router();

// Create post (requires login)
router.post('/', authMiddleware, async (req, res) => {
  const { title, content, imageUrl } = req.body;
  try {
    const newStatus = new Status({
      userId: req.user.userId,
      title,
      content: content || '',
      imageUrl: imageUrl || '',
    });
    await newStatus.save();
    res.status(201).json({ message: 'Post created successfully', newStatus });
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ error: 'Error creating post', details: error.message });
  }
});

// Get all posts
router.get('/', async (req, res) => {
  try {
    const posts = await Status.find().sort({ createdAt: -1 }).populate('userId', 'username');
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching posts' });
  }
});

// Get single post
router.get('/:id', async (req, res) => {
  try {
    const post = await Status.findById(req.params.id).populate('userId', 'username');
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching post' });
  }
});

// Upvote a post (no auth required)
router.post('/:id/upvote', async (req, res) => {
  try {
    const post = await Status.findByIdAndUpdate(
      req.params.id,
      { $inc: { upvotes: 1 } },
      { new: true }
    );
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.status(200).json({ upvotes: post.upvotes });
  } catch (error) {
    res.status(500).json({ error: 'Error upvoting post' });
  }
});

// Add comment (no auth required)
router.post('/:id/comments', async (req, res) => {
  const { content } = req.body;
  try {
    const post = await Status.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.comments.push({ content });
    await post.save();
    res.status(201).json({ comments: post.comments });
  } catch (error) {
    res.status(500).json({ error: 'Error adding comment' });
  }
});

// Edit post (requires auth, must be author)
router.put('/:id', authMiddleware, async (req, res) => {
  const { title, content, imageUrl } = req.body;
  try {
    const post = await Status.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized to edit this post' });
    }
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (imageUrl !== undefined) post.imageUrl = imageUrl;
    await post.save();
    res.status(200).json({ message: 'Post updated successfully', status: post });
  } catch (error) {
    res.status(500).json({ error: 'Error updating post' });
  }
});

// Delete post (requires auth, must be author)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Status.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.userId.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }
    await post.deleteOne();
    res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting post' });
  }
});

module.exports = router;
