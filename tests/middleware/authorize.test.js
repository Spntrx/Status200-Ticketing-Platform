import { jest, test, expect } from '@jest/globals';
import { authorize } from '../../middleware/authorize.js';
import { ticketScope } from '../../utils/ticketAccess.js';

test.each(['user', 'agent'])('%s cannot use admin route', role => {
  const next = jest.fn();
  authorize('admin')({ user: { role } }, {}, next);
  expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));
});
test('admin can use admin route', () => {
  const next = jest.fn();
  authorize('admin')({ user: { role: 'admin' } }, {}, next);
  expect(next).toHaveBeenCalledWith();
});
test('missing identity is rejected', () => {
  const next = jest.fn();
  authorize('admin')({}, {}, next);
  expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
});
test('unknown role fails closed', () => {
  expect(() => ticketScope({ _id: '1', role: 'unknown' })).toThrow('Forbidden');
});
