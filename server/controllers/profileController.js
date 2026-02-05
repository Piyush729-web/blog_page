import asyncHandler from 'express-async-handler';
import Profile from '../models/Profile.js';
import User from '../models/User.js';
import { uploadToCloudinary } from '../utils/uploadUtils.js';

// @desc    Get my profile
// @route   GET /api/profile/me
// @access  Private
export const getMyProfile = asyncHandler(async (req, res) => {
    const profile = await Profile.findOne({ user: req.user._id })
        .populate('user', 'name email role isActivated')
        .populate('followers', 'user bio avatar')
        .populate('following', 'user bio avatar');

    if (!profile) {
        res.status(404);
        throw new Error('Profile not found');
    }

    res.json(profile);
});

// @desc    Get profile by ID
// @route   GET /api/profile/:id
// @access  Public
export const getProfile = asyncHandler(async (req, res) => {
    const profile = await Profile.findById(req.params.id)
        .populate('user', 'name email')
        .populate('followers', 'user bio avatar')
        .populate('following', 'user bio avatar');

    if (!profile) {
        res.status(404);
        throw new Error('Profile not found');
    }

    // Add viewer if authenticated and not the profile owner
    if (req.user && req.user._id.toString() !== profile.user._id.toString()) {
        const alreadyViewed = profile.viewedBy.some(
            view => view.profile.toString() === req.user._id.toString()
        );

        if (!alreadyViewed) {
            const viewerProfile = await Profile.findOne({ user: req.user._id });
            if (viewerProfile) {
                profile.viewedBy.push({
                    profile: viewerProfile._id,
                });
                await profile.save();
            }
        }
    }

    res.json(profile);
});

// @desc    Update profile
// @route   PUT /api/profile
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
    const { bio, avatar } = req.body;

    const profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
        res.status(404);
        throw new Error('Profile not found');
    }

    profile.bio = bio !== undefined ? bio : profile.bio;
    profile.avatar = avatar !== undefined ? avatar : profile.avatar;

    await profile.save();

    const updatedProfile = await Profile.findById(profile._id)
        .populate('user', 'name email role isActivated');

    res.json(updatedProfile);
});

// @desc    Follow/Unfollow profile
// @route   POST /api/profile/follow/:id
// @access  Private
export const followProfile = asyncHandler(async (req, res) => {
    const targetProfile = await Profile.findById(req.params.id);

    if (!targetProfile) {
        res.status(404);
        throw new Error('Profile not found');
    }

    const myProfile = await Profile.findOne({ user: req.user._id });

    if (!myProfile) {
        res.status(404);
        throw new Error('Your profile not found');
    }

    // Can't follow yourself
    if (targetProfile._id.toString() === myProfile._id.toString()) {
        res.status(400);
        throw new Error('You cannot follow yourself');
    }

    // Check if already following
    const isFollowing = myProfile.following.includes(targetProfile._id);

    if (isFollowing) {
        // Unfollow
        myProfile.following = myProfile.following.filter(
            id => id.toString() !== targetProfile._id.toString()
        );
        targetProfile.followers = targetProfile.followers.filter(
            id => id.toString() !== myProfile._id.toString()
        );
    } else {
        // Follow
        myProfile.following.push(targetProfile._id);
        targetProfile.followers.push(myProfile._id);
    }

    await myProfile.save();
    await targetProfile.save();

    res.json({
        isFollowing: !isFollowing,
        followersCount: targetProfile.followers.length,
        followingCount: myProfile.following.length,
    });
});

// @desc    Upload profile avatar
// @route   POST /api/profile/avatar
// @access  Private
export const uploadAvatar = asyncHandler(async (req, res) => {
    if (!req.file) {
        res.status(400);
        throw new Error('No file uploaded');
    }

    const profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
        res.status(404);
        throw new Error('Profile not found');
    }

    try {
        // Upload to Cloudinary (folder: avatars)
        const imageUrl = await uploadToCloudinary(req.file.buffer, 'avatars');

        // Update profile avatar
        profile.avatar = imageUrl;
        await profile.save();

        const updatedProfile = await Profile.findById(profile._id)
            .populate('user', 'name email role isActivated');

        res.json(updatedProfile);
    } catch (error) {
        res.status(500);
        throw new Error(`Upload failed: ${error.message}`);
    }
});
