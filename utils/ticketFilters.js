import AppError from './AppError.js';

export function buildTicketFilters(scope, query) {
  const { search = '', priority = '', status = '' } = query;
  if ([search, priority, status].some(v => typeof v !== 'string') ||
      search.length > 200 ||
      (priority && !['low', 'medium', 'high'].includes(priority)) ||
      (status && !['open', 'in progress', 'closed'].includes(status))) {
    throw new AppError('Invalid ticket filters');
  }
  const filter = { ...scope };
  if (priority) filter.priority = priority;
  if (status) filter.status = status;
  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(escaped, 'i');
    filter.$or = [{ title: pattern }, { description: pattern }];
  }
  return filter;
}
