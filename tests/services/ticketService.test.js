import { jest, describe, test, expect, beforeEach } from '@jest/globals';
const model = { create: jest.fn(), find: jest.fn(), findOne: jest.fn(), findOneAndDelete: jest.fn() };
jest.unstable_mockModule('../../models/Ticket.js', () => ({ default: model }));
const service = await import('../../services/ticketService.js');
const userId = 'user-1', id = 'ticket-1';
const user = { _id: userId, role: 'user' };
beforeEach(() => jest.resetAllMocks());
describe('ticketService', () => {
  test('creates a ticket for the authenticated owner', async () => {
    const body = { title: 'Server error', description: 'Timeout', priority: 'high' };
    const ticket = { ...body, createdBy: userId };
    model.create.mockResolvedValue(ticket);
    expect(await service.createTicket(user, body)).toEqual(ticket);
    expect(model.create).toHaveBeenCalledWith(ticket);
  });
  test('combines owner, priority, status and literal search', async () => {
    const sort = jest.fn().mockResolvedValue([]);
    model.find.mockReturnValue({ sort });
    expect(await service.findTickets(user, { priority: 'high', status: 'open', search: 'a.b' })).toEqual([]);
    expect(model.find).toHaveBeenCalledWith({ createdBy: userId, priority: 'high', status: 'open', $or: [{ title: /a\.b/i }, { description: /a\.b/i }] });
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
  });
  test('rejects invalid filters before querying', () => {
    expect(() => service.findTickets(user, { priority: 'critical' })).toThrow('Invalid ticket filters');
    expect(model.find).not.toHaveBeenCalled();
  });
  test('retrieves an owned ticket', async () => {
    model.findOne.mockResolvedValue({ _id: id });
    expect(await service.findTicket(user, id)).toEqual({ _id: id });
    expect(model.findOne).toHaveBeenCalledWith({ _id: id, createdBy: userId });
  });
  test('rejects missing or inaccessible tickets', async () => {
    model.findOne.mockResolvedValue(null);
    await expect(service.findTicket(user, id)).rejects.toMatchObject({ statusCode: 404 });
  });
  test('updates allowed fields only', async () => {
    const ticket = { status: 'open', createdBy: userId, save: jest.fn() };
    ticket.save.mockResolvedValue(ticket);
    model.findOne.mockResolvedValue(ticket);
    await service.updateTicket(user, id, { status: 'closed', createdBy: 'other' });
    expect(ticket.status).toBe('closed');
    expect(ticket.createdBy).toBe(userId);
    expect(ticket.save).toHaveBeenCalledTimes(1);
  });
  test('deletes only an owned ticket', async () => {
    model.findOneAndDelete.mockResolvedValue({ _id: id });
    await service.deleteTicket(user, id);
    expect(model.findOneAndDelete).toHaveBeenCalledWith({ _id: id, createdBy: userId });
  });
  test('rejects deletion of missing tickets', async () => {
    model.findOneAndDelete.mockResolvedValue(null);
    await expect(service.deleteTicket(user, id)).rejects.toMatchObject({ statusCode: 404 });
  });
});

test.each(['admin', 'agent'])('%s can list all tickets', async role => {
  model.find.mockReturnValue({ sort: jest.fn().mockResolvedValue([]) });
  await service.findTickets({ _id: userId, role }, { priority: 'high' });
  expect(model.find).toHaveBeenCalledWith({ priority: 'high' });
});
test('agent cannot delete tickets', async () => {
  await expect(service.deleteTicket({ _id: userId, role: 'agent' }, id)).rejects.toMatchObject({ statusCode: 403 });
  expect(model.findOneAndDelete).not.toHaveBeenCalled();
});
test('admin can delete any ticket', async () => {
  model.findOneAndDelete.mockResolvedValue({ _id: id });
  await service.deleteTicket({ _id: userId, role: 'admin' }, id);
  expect(model.findOneAndDelete).toHaveBeenCalledWith({ _id: id });
});
