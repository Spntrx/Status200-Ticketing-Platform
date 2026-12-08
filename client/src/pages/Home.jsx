import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';

export default function Home({ user }) {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    apiFetch('/api/tickets')
      .then((data) => setTickets(Array.isArray(data) ? data : data.tickets || []))
      .catch(() => setTickets([]));
  }, []);

  return (
    <div className="page">
      <div className="card hero">
        <div className="hero-logo">STATUS 200</div>
        <h1>Status 200 — Enterprise Ticketing Platform</h1>
        <p className="hero-text">
          Track, prioritize, and resolve support incidents in real time with role-based access control and live status updates.
        </p>

        {!user ? (
          <div className="hero-actions">
            <Link to="/signup" className="btn-primary">Create Account (Sign Up)</Link>
            <Link to="/signin" className="btn-secondary">Sign In</Link>
          </div>
        ) : (
          <Link to="/tickets" className="btn-primary">Open Ticket Dashboard</Link>
        )}
      </div>

      <div className="card">
        <h2>Recent Support Tickets ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <p className="text-muted">Sign in to view or create active support tickets.</p>
        ) : (
          <div className="list">
            {tickets.slice(0, 6).map((t) => (
              <div key={t._id} className="list-item">
                <div>
                  <strong>{t.title}</strong>
                  <p className="item-desc">{t.description}</p>
                </div>
                <span className="ticket-badges">
                  <span className="badge">{t.status || 'open'}</span>{' '}
                  <span className={`badge badge-${t.priority || 'medium'}`}>{t.priority || 'medium'}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
