import { ticketScope } from '../utils/ticketAccess.js';
import Ticket from '../models/Ticket.js';
import AppError from '../utils/AppError.js';
import { findTicket } from './ticketService.js';

export async function getComments(user, id) {
  const ticket = await findTicket(user, id);
  return ticket.comments;
}

export async function addComment(user, id, message) {
  if (typeof message !== 'string' || !message.trim() || message.trim().length > 2000) {
    throw new AppError('Comment must contain 1–2000 characters');
  }
  const ticket = await Ticket.findOneAndUpdate(
    { _id: id, ...ticketScope(user) },
    { $push: { comments: {
      author: user._id, authorName: user.name,
      message: message.trim(), createdAt: new Date()
    } } },
    { new: true, runValidators: true }
  );
  if (!ticket) throw new AppError('Ticket not found or unauthorized', 404);
  return ticket;
}
