
import mongoose from 'mongoose';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';

const isValidId = (id) => mongoose.isValidObjectId(id);

const getAuthenticatedId = (req) =>
  String(req.user?._id || req.user?.id || '');

const canManageUser = (req, id) =>
  getAuthenticatedId(req) === String(id) ||
  req.user?.role === 'admin';

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

// GET /api/users
const getAllUsers = async (req, res) => {
  try {
    // Return plain objects to reduce processing overhead
    const users = await User.find()
      .select('name email role createdAt updatedAt')
      .lean();

    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({
      message: 'Server error fetching users'
    });
  }
};

// GET /api/users/profile
const getUserProfile = async (req, res) => {
  try {
    if (!req.user || !getAuthenticatedId(req)) {
      return res.status(401).json({
        message: 'Not authenticated'
      });
    }

    // Reuse the user retrieved by authentication middleware
    // instead of performing another database query
    return res.status(200).json(publicUser(req.user));

  } catch (error) {
    return res.status(500).json({
      message: 'Server error fetching profile'
    });
  }
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    const user = await User.findById(id).lean();

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json(publicUser(user));
  } catch (error) {
    return res.status(500).json({
      message: 'Server error fetching user'
    });
  }
};

// Shared profile update logic
const updateProfile = async (req, res, userId) => {
  try {
    if (!isValidId(userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    if (!canManageUser(req, userId)) {
      return res.status(403).json({
        message: 'Not authorized to update this user'
      });
    }

    const allowedFields = ['name', 'email', 'role'];
    const body = req.body || {};

    const unsupportedFields = Object.keys(body).filter(
      (key) => !allowedFields.includes(key)
    );

    if (unsupportedFields.length > 0) {
      return res.status(400).json({
        message: 'Unsupported profile fields'
      });
    }

    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        message: 'No profile fields provided'
      });
    }

    if (
      body.role !== undefined &&
      req.user?.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'Only administrators can change roles'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    if (body.name !== undefined) {
      if (
        typeof body.name !== 'string' ||
        !body.name.trim()
      ) {
        return res.status(400).json({
          message: 'A valid name is required'
        });
      }

      user.name = body.name.trim();
    }

    if (body.email !== undefined) {
      if (
        typeof body.email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          body.email.trim()
        )
      ) {
        return res.status(400).json({
          message: 'A valid email is required'
        });
      }

      const email = body.email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email,
        _id: { $ne: userId }
      });

      if (existingUser) {
        return res.status(409).json({
          message: 'Email is already in use'
        });
      }

      user.email = email;
    }

    if (body.role !== undefined) {
      if (!['user', 'agent', 'admin'].includes(body.role)) {
        return res.status(400).json({
          message: 'Invalid user role'
        });
      }

      user.role = body.role;
    }

    const updatedUser = await user.save();

    return res.status(200).json(publicUser(updatedUser));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email is already in use'
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Invalid profile information'
      });
    }

    return res.status(500).json({
      message: 'Server error updating profile'
    });
  }
};

// PUT /api/users/profile
const updateUserProfile = async (req, res) => {
  return updateProfile(
    req,
    res,
    getAuthenticatedId(req)
  );
};

// PUT /api/users/:id
const updateUserById = async (req, res) => {
  return updateProfile(req, res, req.params.id);
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    if (!canManageUser(req, id)) {
      return res.status(403).json({
        message: 'Not authorized to delete this user'
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const associatedTicket = await Ticket.exists({
      createdBy: id
    });

    if (associatedTicket) {
      return res.status(409).json({
        message: 'Cannot delete user with associated tickets'
      });
    }

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json({
      message: 'User deleted successfully',
      id
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Server error deleting user'
    });
  }
};

export {
  getAllUsers,
  getUserProfile,
  getUserById,
  updateUserProfile,
  updateUserById,
  deleteUser
};
