import * as service from '../services/userService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * List users.
 * Administrator only; passwords excluded.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const getAllUsers = asyncHandler(async (req, res) => res.json(await service.listUsers(req.user)));
/**
 * Get own profile.
 * Returns authenticated user profile.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const getUserProfile = asyncHandler(async (req, res) => res.json(await service.getProfile(req.user)));
/**
 * Update own profile.
 * Only name and email are updated. Supplying role is forbidden.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const updateUserProfile = asyncHandler(async (req, res) => res.json(await service.updateProfile(req.user, req.body ?? {})));
/**
 * Change user role.
 * Administrator only. Cannot change own role.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const updateUserRole = asyncHandler(async (req, res) => res.json(await service.changeRole(req.user, req.params.id, req.body?.role)));
/**
 * Delete user.
 * Administrator only. Cannot delete own account. Tickets and comments are not cascade deleted.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const deleteUser = asyncHandler(async (req, res) => {
  await service.deleteUser(req.user, req.params.id);
  res.json({ message: 'User deleted successfully', id: req.params.id });
});
