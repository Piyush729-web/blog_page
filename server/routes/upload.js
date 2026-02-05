import express from 'express';
import { uploadImage } from '../controllers/uploadController.js';
import upload from '../middleware/uploadMiddleware.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Upload single image (protected route)
router.post('/', protect, upload.single('image'), uploadImage);

export default router;
