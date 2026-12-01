
import express from 'express';
const router = express.Router();

import {
  registerUser,
  loginUser
} from '../controllers/authController.js';

import {
  protect
} from '../middleware/authMiddleware.js';

// Public authentication routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected route used to verify authentication
router.get('/me', protect, (req, res) => {
  res.status(200).json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role
  });
});

export default router;
