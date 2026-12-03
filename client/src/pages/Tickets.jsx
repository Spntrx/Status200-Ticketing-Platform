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
    <div style={{ maxWidth: '960px', margin: '32px auto', padding: '0 20px' }}>
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>Create New Ticket</h2>
        {error && <p style={{ color: '#f87171' }}>{error}</p>}
        <form onSubmit={handleCreate} style={{ display: 'grid', gap: '10px', marginTop: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
          <h2>Active Tickets ({filteredTickets.length})</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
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

        <div style={{ display: 'grid', gap: '14px' }}>
          {filteredTickets.map((t) => (
            <div key={t._id} style={{ padding: '16px', borderRadius: '10px', background: '#0f172a', border: '1px solid #1e293b' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ fontSize: '16px' }}>{t.title}</strong>
                  <span style={{ marginLeft: '10px', fontSize: '12px', color: '#93c5fd' }}>[{t.priority}]</span>
                  <p style={{ margin: '6px 0', color: '#cbd5e1', fontSize: '14px' }}>{t.description}</p>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <select value={t.status || 'open'} onChange={(e) => handleStatusChange(t._id, e.target.value)}>
                    <option value="open">Open</option>
                    <option value="in progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button
                    onClick={() => handleDelete(t._id)}
                    style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #1e293b' }}>
                {(t.comments || []).map((c, idx) => (
                  <div key={idx} style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>
                    <strong>{c.authorName || c.author?.name || 'User'}:</strong> {c.message || c.text}
                  </div>
                ))}
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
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
