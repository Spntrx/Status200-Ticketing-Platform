import { ROLES } from './roles.js';
import AppError from './AppError.js';

export function ticketScope(user, action = 'read') {
  if (!user?._id) throw new AppError('Authentication required', 401);
  if (user.role === ROLES.ADMIN) return {};
  if (user.role === ROLES.AGENT) {
    if (action === 'delete') throw new AppError('Forbidden', 403);
    return {};
  }
  if (user.role === ROLES.USER) return { createdBy: user._id };
  throw new AppError('Forbidden', 403);
}
