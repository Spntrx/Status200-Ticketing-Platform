import express from 'express';
import { getAllUsers, getUserProfile, updateUserProfile, updateUserRole, deleteUser } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/authorize.js';
import { ROLES } from '../utils/roles.js';

const router = express.Router();
router.use(protect, authorize(...Object.values(ROLES)));
router.get('/', authorize(ROLES.ADMIN), getAllUsers);
router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);
router.patch('/:id/role', authorize(ROLES.ADMIN), updateUserRole);
router.delete('/:id', authorize(ROLES.ADMIN), deleteUser);
export default router;
