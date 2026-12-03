import { ticketScope } from '../utils/ticketAccess.js';
import Ticket from '../models/Ticket.js';
import AppError from '../utils/AppError.js';
import { buildTicketFilters } from '../utils/ticketFilters.js';

export function createTicket(user, { title, description, priority }) {
  ticketScope(user);
  return Ticket.create({ title, description, priority, createdBy: user._id });
}

export function findTickets(user, query) {
  return Ticket.find(buildTicketFilters(ticketScope(user), query)).sort({ createdAt: -1 });
}

export async function findTicket(user, id) {
  const ticket = await Ticket.findOne({ _id: id, ...ticketScope(user) });
  if (!ticket) throw new AppError('Ticket not found or unauthorized', 404);
  return ticket;
}

export async function updateTicket(user, id, body) {
  const ticket = await findTicket(user, id);
  for (const field of ['title', 'description', 'priority', 'status']) {
    if (body[field] !== undefined) ticket[field] = body[field];
  }
  return ticket.save();
}

export async function deleteTicket(user, id) {
  const ticket = await Ticket.findOneAndDelete({ _id: id, ...ticketScope(user, 'delete') });
  if (!ticket) throw new AppError('Ticket not found or unauthorized', 404);
}
