import express from 'express';

import {
  createTicket,
  getTickets,
  updateTicket,
  deleteTicket,
  getTicketById
} from '../controllers/ticketController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all ticket routes
router.use(protect);

router.post("/", createTicket);
router.get("/", getTickets);
router.get("/:id", getTicketById);
router.put("/:id", updateTicket);
router.delete("/:id", deleteTicket);

export default router;