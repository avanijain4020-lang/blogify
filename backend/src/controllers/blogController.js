import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';

// Calculate reading time in minutes
const calculateReadingTime = (content) => {
  const wordsPerMinute = 200;
  const noOfWords = content.split(/\s+/).length;
  const minutes = noOfWords / wordsPerMinute;
  return Math.ceil(minutes);
};

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public
export const getBlogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const skip = (page - 1) * limit;

    const query = {};

    // Category filter
    if (req.query.category && req.query.category !== 'All') {
      query.category = req.query.category;
    }

    // Search filter
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { title: searchRegex },
        { content: searchRegex },
        { category: searchRegex }
      ];
    }

    // Author filter (e.g. for user dashboard or specific author profile)
    if (req.query.author) {
      query.author = req.query.author;
    }

    // Sort configuration
    let sort = { createdAt: -1 };
    if (req.query.sortBy) {
      const parts = req.query.sortBy.split(':');
      sort = { [parts[0]]: parts[1] === 'desc' ? -1 : 1 };
    }

    const total = await Blog.countDocuments(query);
    
    const blogs = await Blog.find(query)
      .populate('author', 'username profileImage')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    res.json({
      blogs,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single blog by ID
// @route   GET /api/blogs/:id
// @access  Public
export const getBlogById = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('author', 'username email profileImage bio');

    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    res.json(blog);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a blog
// @route   POST /api/blogs
// @access  Private
export const createBlog = async (req, res, next) => {
  try {
    const { title, content, category } = req.body;

    if (!title || !content || !category) {
      res.status(400);
      throw new Error('Please provide title, content and category');
    }

    let image = '';
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    } else if (req.body.image) {
      image = req.body.image;
    }

    const readingTime = calculateReadingTime(content);

    const blog = new Blog({
      title,
      content,
      category,
      image,
      author: req.user._id,
      readingTime,
    });

    const createdBlog = await blog.save();
    res.status(201).json(createdBlog);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a blog
// @route   PUT /api/blogs/:id
// @access  Private
export const updateBlog = async (req, res, next) => {
  try {
    const { title, content, category } = req.body;

    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    // Verify ownership or admin privileges
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to edit this post');
    }

    blog.title = title || blog.title;
    blog.content = content || blog.content;
    blog.category = category || blog.category;

    if (content) {
      blog.readingTime = calculateReadingTime(content);
    }

    if (req.file) {
      blog.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image !== undefined) {
      blog.image = req.body.image;
    }

    const updatedBlog = await blog.save();
    res.json(updatedBlog);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a blog
// @route   DELETE /api/blogs/:id
// @access  Private
export const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    // Verify ownership or admin privileges
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to delete this post');
    }

    // Delete associated comments first
    await Comment.deleteMany({ blogId: blog._id });

    // Delete the blog
    await blog.deleteOne();

    res.json({ message: 'Blog and associated comments removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Like / Unlike a blog
// @route   POST /api/blogs/:id/like
// @access  Private
export const likeBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    const alreadyLikedIndex = blog.likes.indexOf(req.user._id);

    if (alreadyLikedIndex !== -1) {
      // Unlike (remove userId)
      blog.likes.splice(alreadyLikedIndex, 1);
    } else {
      // Like (add userId)
      blog.likes.push(req.user._id);
    }

    await blog.save();
    res.json({ likes: blog.likes });
  } catch (error) {
    next(error);
  }
};
