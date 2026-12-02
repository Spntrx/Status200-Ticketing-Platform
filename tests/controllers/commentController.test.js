import { jest, test, expect, beforeEach } from '@jest/globals';
const service = { getComments: jest.fn(), addComment: jest.fn() };
jest.unstable_mockModule('../../services/commentService.js', () => service);
const controller = await import('../../controllers/commentController.js');
const req = { user: { _id: 'user-1', role: 'user', name: 'Alex' }, params: { id: 'ticket-1' }, body: { message: 'Hello' } };
let res, next;
beforeEach(() => { jest.resetAllMocks(); res = { status: jest.fn().mockReturnThis(), json: jest.fn() }; next = jest.fn(); });
test('returns comments as JSON', async () => {
  const comments = [{ message: 'Hello' }];
  service.getComments.mockResolvedValue(comments);
  await controller.getComments(req, res, next);
  expect(service.getComments).toHaveBeenCalledWith(req.user, req.params.id);
  expect(res.json).toHaveBeenCalledWith(comments);
});
test('returns 201 after adding a comment', async () => {
  const ticket = { _id: req.params.id };
  service.addComment.mockResolvedValue(ticket);
  await controller.addComment(req, res, next);
  expect(service.addComment).toHaveBeenCalledWith(req.user, req.params.id, req.body.message);
  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith({ message: 'Comment added', ticket });
});
test.each(['getComments', 'addComment'])('%s forwards service errors', async method => {
  const error = new Error('Service failed');
  service[method].mockRejectedValue(error);
  await controller[method](req, res, next);
  expect(next).toHaveBeenCalledWith(error);
  expect(res.json).not.toHaveBeenCalled();
});
