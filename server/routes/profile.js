import express from 'express';
import {
    getMyProfile,
    getProfile,
    updateProfile,
    followProfile,
    uploadAvatar,
} from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/me', protect, getMyProfile);
router.get('/:id', getProfile);
router.put('/', protect, updateProfile);
router.post('/avatar', protect, upload.single('avatar'), uploadAvatar);
router.post('/follow/:id', protect, followProfile);

export default router;
