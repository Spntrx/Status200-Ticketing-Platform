import { jest, test, expect, beforeEach } from '@jest/globals';
const service = { createTicket: jest.fn(), findTickets: jest.fn(), findTicket: jest.fn(), updateTicket: jest.fn(), deleteTicket: jest.fn() };
jest.unstable_mockModule('../../services/ticketService.js', () => service);
const controller = await import('../../controllers/ticketController.js');
const req = { user: { _id: 'user-1', role: 'user' }, params: { id: 'ticket-1' }, body: { title: 'Server error' }, query: { priority: 'high' } };
let res, next;
beforeEach(() => { jest.resetAllMocks(); res = { status: jest.fn().mockReturnThis(), json: jest.fn() }; next = jest.fn(); });
const ticket = { _id: 'ticket-1' };
test('create returns 201 and ticket', async () => {
  service.createTicket.mockResolvedValue(ticket);
  await controller.createTicket(req, res, next);
  expect(service.createTicket).toHaveBeenCalledWith(req.user, req.body);
  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith({ message: 'Ticket created successfully', ticket });
});
test('list forwards filters and returns tickets', async () => {
  service.findTickets.mockResolvedValue([ticket]);
  await controller.getTickets(req, res, next);
  expect(service.findTickets).toHaveBeenCalledWith(req.user, req.query);
  expect(res.json).toHaveBeenCalledWith([ticket]);
});
test('get returns one ticket', async () => {
  service.findTicket.mockResolvedValue(ticket);
  await controller.getTicketById(req, res, next);
  expect(service.findTicket).toHaveBeenCalledWith(req.user, req.params.id);
  expect(res.json).toHaveBeenCalledWith(ticket);
});
test('update returns updated ticket', async () => {
  service.updateTicket.mockResolvedValue(ticket);
  await controller.updateTicket(req, res, next);
  expect(service.updateTicket).toHaveBeenCalledWith(req.user, req.params.id, req.body);
  expect(res.json).toHaveBeenCalledWith({ message: 'Ticket updated successfully', ticket });
});
test('delete returns success message', async () => {
  await controller.deleteTicket(req, res, next);
  expect(service.deleteTicket).toHaveBeenCalledWith(req.user, req.params.id);
  expect(res.json).toHaveBeenCalledWith({ message: 'Ticket deleted successfully' });
});
test.each([['createTicket','createTicket'], ['getTickets','findTickets'], ['getTicketById','findTicket'], ['updateTicket','updateTicket'], ['deleteTicket','deleteTicket']])('%s forwards service errors', async (handler, method) => {
  const error = new Error('Service failed');
  service[method].mockRejectedValue(error);
  await controller[handler](req, res, next);
  expect(next).toHaveBeenCalledWith(error);
  expect(res.json).not.toHaveBeenCalled();
});
