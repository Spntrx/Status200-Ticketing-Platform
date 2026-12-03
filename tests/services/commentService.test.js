import { jest, test, expect, beforeEach } from '@jest/globals';
const model = { findOne: jest.fn(), findOneAndUpdate: jest.fn() };
jest.unstable_mockModule('../../models/Ticket.js', () => ({ default: model }));
const service = await import('../../services/commentService.js');
const user = { _id: 'user-1', name: 'Alex', role: 'user' }, id = 'ticket-1';
beforeEach(() => jest.resetAllMocks());
test('retrieves comments from an owned ticket', async () => {
  const comments = [{ message: 'Hello' }];
  model.findOne.mockResolvedValue({ comments });
  expect(await service.getComments(user, id)).toEqual(comments);
  expect(model.findOne).toHaveBeenCalledWith({ _id: id, createdBy: user._id });
});
test('adds a trimmed comment with server-generated author and date', async () => {
  const ticket = { _id: id };
  model.findOneAndUpdate.mockResolvedValue(ticket);
  expect(await service.addComment(user, id, ' Hello ')).toEqual(ticket);
  expect(model.findOneAndUpdate).toHaveBeenCalledWith(
    { _id: id, createdBy: user._id },
    { $push: { comments: { author: user._id, authorName: user.name, message: 'Hello', createdAt: expect.any(Date) } } },
    { new: true, runValidators: true }
  );
});
test.each(['', '   ', null, 123, 'x'.repeat(2001)])('rejects invalid comment %#', async message => {
  await expect(service.addComment(user, id, message)).rejects.toMatchObject({ statusCode: 400 });
  expect(model.findOneAndUpdate).not.toHaveBeenCalled();
});
test('rejects comments on missing or inaccessible tickets', async () => {
  model.findOneAndUpdate.mockResolvedValue(null);
  await expect(service.addComment(user, id, 'Hello')).rejects.toMatchObject({ statusCode: 404 });
});
test('rejects reading inaccessible comments', async () => {
  model.findOne.mockResolvedValue(null);
  await expect(service.getComments(user, id)).rejects.toMatchObject({ statusCode: 404 });
});

test('agent can comment on any ticket', async () => {
  model.findOneAndUpdate.mockResolvedValue({ _id: id });
  await service.addComment({ ...user, role: 'agent' }, id, 'Hello');
  expect(model.findOneAndUpdate.mock.calls[0][0]).toEqual({ _id: id });
});
