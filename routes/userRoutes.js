
import express from 'express';

import {
  getAllUsers,
  getUserProfile,
  getUserById,
  updateUserProfile,
  updateUserById,
  updateUserRole,
  deleteUser
} from '../controllers/userController.js';

import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/authorize.js';
import { ROLES } from '../utils/roles.js';

const router = express.Router();

// Authentication and role verification
router.use(protect, authorize(...Object.values(ROLES)));

// Administrator-only user directory
router.get('/', authorize(ROLES.ADMIN), getAllUsers);

// Authenticated user profile
router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);

// Individual user management
router.get('/:id', getUserById);
router.put('/:id', updateUserById);

// Administrator-only operations
router.patch('/:id/role', authorize(ROLES.ADMIN), updateUserRole);
router.delete('/:id', authorize(ROLES.ADMIN), deleteUser);

export default router;
