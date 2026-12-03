import mongoose from 'mongoose';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import AppError from '../utils/AppError.js';
import { ROLES } from '../utils/roles.js';

function requireAdmin(actor) {
  if (actor?.role !== ROLES.ADMIN) {
    throw new AppError('Forbidden', 403);
  }
}

function validateId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid user ID', 400);
  }
}

function requireOwnerOrAdmin(actor, id) {
  if (
    String(actor?._id) !== String(id) &&
    actor?.role !== ROLES.ADMIN
  ) {
    throw new AppError('Forbidden', 403);
  }
}

function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

// Administrator-only user directory
export async function listUsers(actor) {
  requireAdmin(actor);

  return User.find()
    .select('name email role createdAt updatedAt')
    .lean();
}

// Reuse the authenticated user to avoid redundant queries
export async function getProfile(actor) {
  if (!actor?._id) {
    throw new AppError('Authentication required', 401);
  }

  return publicUser(actor);
}

// Retrieve an individual user
export async function getUserById(actor, id) {
  validateId(id);
  requireOwnerOrAdmin(actor, id);

  const user = await User.findById(id).lean();

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return publicUser(user);
}

// Shared profile update logic
async function updateUser(actor, id, body) {
  validateId(id);
  requireOwnerOrAdmin(actor, id);

  body = body ?? {};

  if (Object.hasOwn(body, 'role')) {
    throw new AppError(
      'Role changes require the admin endpoint',
      403
    );
  }

  const allowedFields = ['name', 'email'];

  const unsupportedFields = Object.keys(body).filter(
    field => !allowedFields.includes(field)
  );

  if (unsupportedFields.length > 0) {
    throw new AppError('Unsupported profile fields', 400);
  }

  if (Object.keys(body).length === 0) {
    throw new AppError('No profile fields provided', 400);
  }

  const user = await User.findById(id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (body.name !== undefined) {
    if (
      typeof body.name !== 'string' ||
      !body.name.trim()
    ) {
      throw new AppError('Invalid name', 400);
    }

    user.name = body.name.trim();
  }

  if (body.email !== undefined) {
    if (
      typeof body.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
    ) {
      throw new AppError('Invalid email', 400);
    }

    user.email = body.email.trim().toLowerCase();
  }

  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('Email already registered', 409);
    }

    if (error.name === 'ValidationError') {
      throw new AppError('Invalid profile information', 400);
    }

    throw error;
  }

  return publicUser(user);
}

// Update authenticated user's profile
export async function updateProfile(actor, body) {
  if (!actor?._id) {
    throw new AppError('Authentication required', 401);
  }

  return updateUser(actor, actor._id, body);
}

// Update individual user
export async function updateUserById(actor, id, body) {
  return updateUser(actor, id, body);
}

// Administrator-only role changes
export async function changeRole(actor, id, role) {
  requireAdmin(actor);
  validateId(id);

  if (!Object.values(ROLES).includes(role)) {
    throw new AppError('Invalid role', 400);
  }

  if (String(actor._id) === String(id)) {
    throw new AppError('Cannot change your own role', 403);
  }

  const user = await User.findByIdAndUpdate(
    id,
    { $set: { role } },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return publicUser(user);
}

// Administrator-only account deletion
export async function deleteUser(actor, id) {
  requireAdmin(actor);
  validateId(id);

  if (String(actor._id) === String(id)) {
    throw new AppError(
      'Cannot delete your own admin account',
      403
    );
  }

  const user = await User.findById(id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Preserve tickets and comment ownership
  const associatedTicket = await Ticket.exists({
    $or: [
      { createdBy: id },
      { 'comments.author': id }
    ]
  });

  if (associatedTicket) {
    throw new AppError(
      'Cannot delete user with associated tickets or comments',
      409
    );
  }

  const deletedUser = await User.findByIdAndDelete(id);

  if (!deletedUser) {
    throw new AppError('User not found', 404);
  }
}
