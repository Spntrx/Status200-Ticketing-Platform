
import * as service from '../services/userService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// GET /api/users
export const getAllUsers = asyncHandler(async (req, res) => {
  res.json(await service.listUsers(req.user));
});

// GET /api/users/profile
export const getUserProfile = asyncHandler(async (req, res) => {
  res.json(await service.getProfile(req.user));
});

// GET /api/users/:id
export const getUserById = asyncHandler(async (req, res) => {
  res.json(
    await service.getUserById(req.user, req.params.id)
  );
});

// PUT /api/users/profile
export const updateUserProfile = asyncHandler(async (req, res) => {
  res.json(
    await service.updateProfile(req.user, req.body ?? {})
  );
});

// PUT /api/users/:id
export const updateUserById = asyncHandler(async (req, res) => {
  res.json(
    await service.updateUserById(
      req.user,
      req.params.id,
      req.body ?? {}
    )
  );
});

// PATCH /api/users/:id/role
export const updateUserRole = asyncHandler(async (req, res) => {
  res.json(
    await service.changeRole(
      req.user,
      req.params.id,
      req.body?.role
    )
  );
});

// DELETE /api/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  await service.deleteUser(req.user, req.params.id);

  res.json({
    message: 'User deleted successfully',
    id: req.params.id
  });
});
