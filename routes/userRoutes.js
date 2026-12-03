import express from 'express';

import {
  getAllUsers,
  getUserProfile,
  getUserById,
  updateUserProfile,
  updateUserById,
  deleteUser
} from '../controllers/userController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// User directory
router.get('/', protect, getAllUsers);

// Current authenticated user's profile
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

// Individual user management
router.get('/:id', protect, getUserById);
router.put('/:id', protect, updateUserById);
router.delete('/:id', protect, deleteUser);

export default router;
