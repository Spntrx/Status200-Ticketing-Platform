import express from 'express';
import { createTicket, getTickets, getTicketById, updateTicket, deleteTicket } from '../controllers/ticketController.js';
import { protect } from '../middleware/authMiddleware.js';
import commentRoutes from './commentRoutes.js';

import { authorize } from '../middleware/authorize.js';
import { ROLES } from '../utils/roles.js';

const router = express.Router();
router.use(protect, authorize(...Object.values(ROLES)));
router.use('/:id/comments', commentRoutes);
router.post('/', createTicket);
router.get('/', getTickets);
router.get('/:id', getTicketById);
router.put('/:id', updateTicket);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.USER), deleteTicket);
export default router;
