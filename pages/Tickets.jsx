import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [commentText, setCommentText] = useState({});
  const [error, setError] = useState('');

  const loadTickets = async () => {
    try {
      const data = await apiFetch('/api/tickets');
      setTickets(Array.isArray(data) ? data : data.tickets || []);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/tickets', {
        method: 'POST',
        body: JSON.stringify({ title, priority, description }),
      });
      setTitle('');
      setDescription('');
      loadTickets();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await apiFetch(`/api/tickets/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      loadTickets();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiFetch(`/api/tickets/${id}`, { method: 'DELETE' });
      loadTickets();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddComment = async (id) => {
    const text = (commentText[id] || '').trim();
    if (!text) return;
    try {
      await apiFetch(`/api/tickets/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ message: text }),
      });
      setCommentText((prev) => ({ ...prev, [id]: '' }));
      loadTickets();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      !search ||
      t.title?.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page">
      <div className="card">
        <h2>Create New Ticket</h2>
        {error && <p className="error-text">{error}</p>}
        <form onSubmit={handleCreate} className="form-stack">
          <div className="form-row">
            <input placeholder="Ticket title..." value={title} onChange={(e) => setTitle(e.target.value)} required />
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <textarea rows="2" placeholder="Describe the issue..." value={description} onChange={(e) => setDescription(e.target.value)} required />
          <button type="submit" className="btn-primary">+ Create Ticket</button>
        </form>
      </div>

      <div className="card">
        <div className="toolbar">
          <h2>Active Tickets ({filteredTickets.length})</h2>
          <div className="toolbar-filters">
            <input
              placeholder="Search tickets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in progress">In Progress</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        <div className="list">
          {filteredTickets.map((t) => (
            <div key={t._id} className="ticket">
              <div className="ticket-header">
                <div>
                  <strong className="ticket-title">{t.title}</strong>
                  <span className={`badge badge-${t.priority || 'medium'}`}>{t.priority || 'medium'}</span>
                  <p className="ticket-desc">{t.description}</p>
                </div>

                <div className="ticket-actions">
                  <select value={t.status || 'open'} onChange={(e) => handleStatusChange(t._id, e.target.value)}>
                    <option value="open">Open</option>
                    <option value="in progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button onClick={() => handleDelete(t._id)} className="btn-danger btn-sm">
                    Delete
                  </button>
                </div>
              </div>

              <div className="comments">
                {(t.comments || []).map((c, idx) => (
                  <div key={idx} className="comment">
                    <strong>{c.authorName || c.author?.name || 'User'}:</strong> {c.message || c.text}
                  </div>
                ))}
                <div className="comment-form">
                  <input
                    placeholder="Add a comment..."
                    value={commentText[t._id] || ''}
                    onChange={(e) => setCommentText((prev) => ({ ...prev, [t._id]: e.target.value }))}
                  />
                  <button onClick={() => handleAddComment(t._id)} className="btn-secondary">Comment</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
