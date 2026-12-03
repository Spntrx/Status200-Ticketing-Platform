import * as service from '../services/ticketService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Create ticket.
 * Owner is the authenticated user. Initial status is open.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await service.createTicket(req.user, req.body);
  res.status(201).json({ message: 'Ticket created successfully', ticket });
});

/**
 * List and filter tickets.
 * Admins and agents can access all tickets; users can access only their own. Filters combine; newest tickets first.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const getTickets = asyncHandler(async (req, res) => {
  res.json(await service.findTickets(req.user, req.query));
});

/**
 * Get ticket.
 * Admins and agents can access all tickets; users can access only their own.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const getTicketById = asyncHandler(async (req, res) => {
  res.json(await service.findTicket(req.user, req.params.id));
});

/**
 * Update ticket.
 * Admins and agents can access all tickets; users can access only their own. Only title, description, priority and status are updated; omitted fields remain unchanged.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await service.updateTicket(req.user, req.params.id, req.body);
  res.json({ message: 'Ticket updated successfully', ticket });
});

/**
 * Delete ticket.
 * Admins may delete any ticket; users may delete their own. Agents cannot delete tickets.
 * @param {import("express").Request} req - Express request.
 * @param {import("express").Response} res - JSON response.
 * @param {import("express").NextFunction} next - Error forwarding callback.
 * @returns {Promise<void>} Completion of request handling.
 */
export const deleteTicket = asyncHandler(async (req, res) => {
  await service.deleteTicket(req.user, req.params.id);
  res.json({ message: 'Ticket deleted successfully' });
});
