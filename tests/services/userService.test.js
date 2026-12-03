
import { jest, test, expect, beforeEach } from '@jest/globals';

const model = {
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn()
};

jest.unstable_mockModule('../../models/User.js', () => ({
  default: model
}));

const service = await import('../../services/userService.js');

const USER_ID = '507f1f77bcf86cd799439011';
const ADMIN_ID = '507f1f77bcf86cd799439012';
const OTHER_ID = '507f1f77bcf86cd799439013';

const user = {
  _id: USER_ID,
  role: 'user'
};

const admin = {
  _id: ADMIN_ID,
  role: 'admin'
};

beforeEach(() => jest.resetAllMocks());

test('profile cannot escalate role', async () => {
  await expect(
    service.updateProfile(user, { role: 'admin' })
  ).rejects.toMatchObject({
    statusCode: 403
  });

  expect(model.findById).not.toHaveBeenCalled();
});

test('non-admin cannot change roles', async () => {
  await expect(
    service.changeRole(user, OTHER_ID, 'admin')
  ).rejects.toMatchObject({
    statusCode: 403
  });

  expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
});

test('admin can promote another user', async () => {
  model.findByIdAndUpdate.mockReturnValue({
    select: jest.fn().mockResolvedValue({
      _id: USER_ID,
      name: 'Test User',
      email: 'test@example.com',
      role: 'agent'
    })
  });

  expect(
    await service.changeRole(admin, USER_ID, 'agent')
  ).toMatchObject({
    _id: USER_ID,
    name: 'Test User',
    email: 'test@example.com',
    role: 'agent'
  });

  expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
    USER_ID,
    { $set: { role: 'agent' } },
    { new: true, runValidators: true }
  );
});

test('admin cannot change own role', async () => {
  await expect(
    service.changeRole(admin, ADMIN_ID, 'user')
  ).rejects.toMatchObject({
    statusCode: 403
  });

  expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
});

test('agent cannot delete users', async () => {
  await expect(
    service.deleteUser(
      { ...user, role: 'agent' },
      OTHER_ID
    )
  ).rejects.toMatchObject({
    statusCode: 403
  });

  expect(model.findByIdAndDelete).not.toHaveBeenCalled();
});

test('rejects invalid user IDs', async () => {
  await expect(
    service.changeRole(admin, 'invalid-id', 'agent')
  ).rejects.toMatchObject({
    statusCode: 400
  });

  expect(model.findByIdAndUpdate).not.toHaveBeenCalled();
});
