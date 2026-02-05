import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Blog from '../models/Blog.js';

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = asyncHandler(async (req, res) => {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
});

// @desc    Change user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
export const changeUserRole = asyncHandler(async (req, res) => {
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
        res.status(400);
        throw new Error('Invalid role');
    }

    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    user.role = role;
    await user.save();

    res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        message: `User role updated to ${role}`,
    });
});

// @desc    Block/Unblock user
// @route   PUT /api/admin/users/:id/block
// @access  Private/Admin
export const toggleBlockUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    // Can't block yourself
    if (user._id.toString() === req.user._id.toString()) {
        res.status(400);
        throw new Error('You cannot block yourself');
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isBlocked: user.isBlocked,
        message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`,
    });
});
