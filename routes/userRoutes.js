import express from 'express';
const router = express.Router();
import {
  getAllUsers,
  getUserProfile,
  updateUserProfile,
  deleteUser,
} from '../controllers/userController.js';

import { protect } from '../middleware/authMiddleware.js';

// Routes mounted at /api/users
router.get('/', protect, getAllUsers);
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.delete('/:id', protect, deleteUser);

export default router;