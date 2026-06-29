import User from '../models/User.js';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';

// @desc    Get system stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getSystemStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBlogs = await Blog.countDocuments();
    const totalComments = await Comment.countDocuments();

    // Group blogs by category
    const categoryStats = await Blog.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get top 5 most liked blogs
    const topBlogs = await Blog.find()
      .populate('author', 'username')
      .sort({ 'likes.length': -1 })
      .limit(5);

    // Get 5 recent signups
    const recentUsers = await User.find()
      .select('username email createdAt role')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totals: {
        users: totalUsers,
        blogs: totalBlogs,
        comments: totalComments,
      },
      categoryStats,
      topBlogs,
      recentUsers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user.role === 'admin') {
      res.status(400);
      throw new Error('Cannot delete admin user');
    }

    // Cascade delete user's content:
    // 1. Delete comments left by this user
    await Comment.deleteMany({ userId: user._id });

    // 2. Delete user's blog posts (and comments on those posts)
    const userBlogs = await Blog.find({ author: user._id });
    for (const blog of userBlogs) {
      await Comment.deleteMany({ blogId: blog._id });
      await blog.deleteOne();
    }

    // 3. Remove user ID from all blog likes
    await Blog.updateMany(
      { likes: user._id },
      { $pull: { likes: user._id } }
    );

    // 4. Delete user
    await user.deleteOne();

    res.json({ message: 'User and all associated content removed' });
  } catch (error) {
    next(error);
  }
};
