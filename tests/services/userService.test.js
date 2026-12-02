import { jest, test, expect, beforeEach } from '@jest/globals';
const model = { find: jest.fn(), findById: jest.fn(), findByIdAndUpdate: jest.fn(), findByIdAndDelete: jest.fn() };
jest.unstable_mockModule('../../models/User.js', () => ({ default: model }));
const service = await import('../../services/userService.js');
const user = { _id: 'u', role: 'user' };
const admin = { _id: 'a', role: 'admin' };
beforeEach(() => jest.resetAllMocks());
test('profile cannot escalate role', async () => {
  await expect(service.updateProfile(user, { role: 'admin' })).rejects.toMatchObject({ statusCode: 403 });
  expect(model.findById).not.toHaveBeenCalled();
});
test('non-admin cannot change roles', async () => {
  await expect(service.changeRole(user, 'other', 'admin')).rejects.toMatchObject({ statusCode: 403 });
  expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
});
test('admin can promote another user', async () => {
  model.findByIdAndUpdate.mockReturnValue({ select: jest.fn().mockResolvedValue({ role: 'agent' }) });
  expect(await service.changeRole(admin, 'u', 'agent')).toEqual({ role: 'agent' });
  expect(model.findByIdAndUpdate).toHaveBeenCalledWith('u', { $set: { role: 'agent' } }, { new: true, runValidators: true });
});
test('admin cannot change own role', async () => {
  await expect(service.changeRole(admin, 'a', 'user')).rejects.toMatchObject({ statusCode: 403 });
});
test('agent cannot delete users', async () => {
  await expect(service.deleteUser({ ...user, role: 'agent' }, 'other')).rejects.toMatchObject({ statusCode: 403 });
  expect(model.findByIdAndDelete).not.toHaveBeenCalled();
});
