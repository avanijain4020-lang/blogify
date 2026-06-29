import Comment from '../models/Comment.js';
import Blog from '../models/Blog.js';
import { sendCommentNotification } from '../services/emailService.js';

// @desc    Add a comment
// @route   POST /api/comments
// @access  Private
export const addComment = async (req, res, next) => {
  try {
    const { blogId, commentText } = req.body;

    if (!blogId || !commentText) {
      res.status(400);
      throw new Error('Please provide blogId and commentText');
    }

    const blog = await Blog.findById(blogId).populate('author', 'username email');
    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    const comment = new Comment({
      blogId,
      userId: req.user._id,
      commentText,
    });

    const savedComment = await comment.save();

    // Populate user info for frontend response
    const populatedComment = await Comment.findById(savedComment._id)
      .populate('userId', 'username profileImage');

    // Notify author via email (non-blocking)
    if (blog.author && blog.author.email && blog.author._id.toString() !== req.user._id.toString()) {
      sendCommentNotification(
        blog.author.email,
        blog.author.username,
        req.user.username,
        blog.title,
        commentText
      );
    }

    res.status(201).json(populatedComment);
  } catch (error) {
    next(error);
  }
};

// @desc    Get comments for a blog
// @route   GET /api/comments/:blogId
// @access  Public
export const getCommentsByBlogId = async (req, res, next) => {
  try {
    const comments = await Comment.find({ blogId: req.params.blogId })
      .populate('userId', 'username profileImage')
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      res.status(404);
      throw new Error('Comment not found');
    }

    const blog = await Blog.findById(comment.blogId);
    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    // Auth check: comment owner OR blog owner OR admin
    const isCommentOwner = comment.userId.toString() === req.user._id.toString();
    const isBlogOwner = blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCommentOwner && !isBlogOwner && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to delete this comment');
    }

    await comment.deleteOne();
    res.json({ message: 'Comment removed successfully' });
  } catch (error) {
    next(error);
  }
};
