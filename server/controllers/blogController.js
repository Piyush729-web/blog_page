import asyncHandler from 'express-async-handler';
import Blog from '../models/Blog.js';
import Profile from '../models/Profile.js';

// @desc    Get all blogs with search and filter
// @route   GET /api/blogs
// @access  Public
export const getBlogs = asyncHandler(async (req, res) => {
    const { search, category, author, page = 1, limit = 10 } = req.query;

    const query = {};

    // Search by title or content
    if (search) {
        query.$text = { $search: search };
    }

    // Filter by category
    if (category) {
        query.category = category;
    }

    // Filter by author
    if (author) {
        query.author = author;
    }

    const blogs = await Blog.find(query)
        .populate('author', 'name email')
        .populate('category', 'name')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

    const count = await Blog.countDocuments(query);

    res.json({
        blogs,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
        total: count,
    });
});

// @desc    Get single blog
// @route   GET /api/blogs/:id
// @access  Public
export const getBlog = asyncHandler(async (req, res) => {
    const blog = await Blog.findById(req.params.id)
        .populate('author', 'name email')
        .populate('category', 'name')
        .populate('comments.user', 'name');

    if (!blog) {
        res.status(404);
        throw new Error('Blog not found');
    }

    // Add viewer if authenticated and not already viewed
    if (req.user && !blog.viewedBy.includes(req.user._id)) {
        blog.viewedBy.push(req.user._id);
        await blog.save();
    }

    res.json(blog);
});

// @desc    Create blog
// @route   POST /api/blogs
// @access  Private (activated users only)
export const createBlog = asyncHandler(async (req, res) => {
    const { title, content, coverImage, category } = req.body;

    if (!title || !content || !category) {
        res.status(400);
        throw new Error('Please provide title, content, and category');
    }

    const blog = await Blog.create({
        title,
        content,
        coverImage,
        category,
        author: req.user._id,
    });

    const populatedBlog = await Blog.findById(blog._id)
        .populate('author', 'name email')
        .populate('category', 'name');

    res.status(201).json(populatedBlog);
});

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private
export const updateBlog = asyncHandler(async (req, res) => {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
        res.status(404);
        throw new Error('Blog not found');
    }

    // Check ownership or admin
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Not authorized to update this blog');
    }

    const { title, content, coverImage, category } = req.body;

    blog.title = title || blog.title;
    blog.content = content || blog.content;
    blog.coverImage = coverImage || blog.coverImage;
    blog.category = category || blog.category;

    await blog.save();

    const updatedBlog = await Blog.findById(blog._id)
        .populate('author', 'name email')
        .populate('category', 'name');

    res.json(updatedBlog);
});

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private
export const deleteBlog = asyncHandler(async (req, res) => {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
        res.status(404);
        throw new Error('Blog not found');
    }

    // Check ownership or admin
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Not authorized to delete this blog');
    }

    await blog.deleteOne();

    res.json({ message: 'Blog deleted successfully' });
});

// @desc    Like blog
// @route   POST /api/blogs/:id/like
// @access  Private
export const likeBlog = asyncHandler(async (req, res) => {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
        res.status(404);
        throw new Error('Blog not found');
    }

    // Remove from dislikes if present
    blog.dislikes = blog.dislikes.filter(id => id.toString() !== req.user._id.toString());

    // Toggle like
    if (blog.likes.includes(req.user._id)) {
        blog.likes = blog.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
        blog.likes.push(req.user._id);
    }

    await blog.save();

    res.json({ likes: blog.likes.length, dislikes: blog.dislikes.length });
});

// @desc    Dislike blog
// @route   POST /api/blogs/:id/dislike
// @access  Private
export const dislikeBlog = asyncHandler(async (req, res) => {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
        res.status(404);
        throw new Error('Blog not found');
    }

    // Remove from likes if present
    blog.likes = blog.likes.filter(id => id.toString() !== req.user._id.toString());

    // Toggle dislike
    if (blog.dislikes.includes(req.user._id)) {
        blog.dislikes = blog.dislikes.filter(id => id.toString() !== req.user._id.toString());
    } else {
        blog.dislikes.push(req.user._id);
    }

    await blog.save();

    res.json({ likes: blog.likes.length, dislikes: blog.dislikes.length });
});

// @desc    Add comment
// @route   POST /api/blogs/:id/comment
// @access  Private
export const addComment = asyncHandler(async (req, res) => {
    const { text } = req.body;

    if (!text) {
        res.status(400);
        throw new Error('Comment text is required');
    }

    const blog = await Blog.findById(req.params.id);

    if (!blog) {
        res.status(404);
        throw new Error('Blog not found');
    }

    blog.comments.push({
        user: req.user._id,
        text,
    });

    await blog.save();

    const updatedBlog = await Blog.findById(blog._id)
        .populate('comments.user', 'name');

    res.json(updatedBlog.comments);
});

// @desc    Delete comment
// @route   DELETE /api/blogs/:id/comment/:commentId
// @access  Private
export const deleteComment = asyncHandler(async (req, res) => {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
        res.status(404);
        throw new Error('Blog not found');
    }

    const comment = blog.comments.id(req.params.commentId);

    if (!comment) {
        res.status(404);
        throw new Error('Comment not found');
    }

    // Check ownership or admin
    if (comment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Not authorized to delete this comment');
    }

    blog.comments.pull(req.params.commentId);
    await blog.save();

    res.json({ message: 'Comment deleted successfully' });
});
