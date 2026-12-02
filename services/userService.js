import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { ROLES } from '../utils/roles.js';

function requireAdmin(actor) {
  if (actor?.role !== ROLES.ADMIN) throw new AppError('Forbidden', 403);
}

export function listUsers(actor) {
  requireAdmin(actor);
  return User.find().select('-password');
}

export async function getProfile(actor) {
  const user = await User.findById(actor._id).select('-password');
  if (!user) throw new AppError('User not found', 404);
  return user;
}

export async function updateProfile(actor, body) {
  if (Object.hasOwn(body, 'role')) throw new AppError('Role changes require the admin endpoint', 403);
  const user = await getProfile(actor);
  for (const field of ['name', 'email']) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== 'string' || !body[field].trim()) throw new AppError(`Invalid ${field}`);
      user[field] = body[field].trim();
    }
  }
  try { await user.save(); } catch (error) {
    if (error.code === 11000) throw new AppError('Email already registered', 409);
    throw error;
  }
  return user;
}

export async function changeRole(actor, id, role) {
  requireAdmin(actor);
  if (!Object.values(ROLES).includes(role)) throw new AppError('Invalid role');
  if (String(actor._id) === String(id)) throw new AppError('Cannot change your own role', 403);
  const user = await User.findByIdAndUpdate(id, { $set: { role } }, { new: true, runValidators: true }).select('-password');
  if (!user) throw new AppError('User not found', 404);
  return user;
}

export async function deleteUser(actor, id) {
  requireAdmin(actor);
  if (String(actor._id) === String(id)) throw new AppError('Cannot delete your own admin account', 403);
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError('User not found', 404);
}
