import express from 'express';
import {
    register,
    login,
    activateAccount,
    forgotPassword,
    resetPassword,
    changePassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/activate/:token', activateAccount);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.post('/change-password', protect, changePassword);

export default router;
