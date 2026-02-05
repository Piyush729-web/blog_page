import express from 'express';
import {
    getAllUsers,
    changeUserRole,
    toggleBlockUser,
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';

const router = express.Router();

router.use(protect, requireAdmin); // All routes require admin

router.get('/users', getAllUsers);
router.put('/users/:id/role', changeUserRole);
router.put('/users/:id/block', toggleBlockUser);

export default router;
