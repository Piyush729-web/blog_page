import asyncHandler from 'express-async-handler';
import { uploadToCloudinary } from '../utils/uploadUtils.js';

// @desc    Upload image to Cloudinary
// @route   POST /api/upload
// @access  Private
export const uploadImage = asyncHandler(async (req, res) => {
    if (!req.file) {
        res.status(400);
        throw new Error('No file uploaded');
    }

    try {
        // Get folder from query params or default to 'uploads'
        const folder = req.query.folder || 'uploads';

        // Upload to Cloudinary
        const imageUrl = await uploadToCloudinary(req.file.buffer, folder);

        res.status(200).json({
            success: true,
            url: imageUrl,
            message: 'Image uploaded successfully',
        });
    } catch (error) {
        res.status(500);
        throw new Error(`Upload failed: ${error.message}`);
    }
});
