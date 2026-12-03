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
    <div style={{ maxWidth: '960px', margin: '32px auto', padding: '0 20px' }}>
      <div className="card" style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{
          display: 'inline-block',
          background: '#2563eb',
          color: '#fff',
          fontWeight: '800',
          fontSize: '22px',
          padding: '10px 18px',
          borderRadius: '12px',
          marginBottom: '12px',
        }}>
          STATUS 200
        </div>
        <h1>Status 200 — Enterprise Ticketing Platform</h1>
        <p style={{ color: '#94a3b8', maxWidth: '620px', margin: '10px auto 20px' }}>
          Track, prioritize, and resolve support incidents in real time with role-based access control and live status updates.
        </p>

        {!user ? (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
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
          <p style={{ color: '#94a3b8' }}>Sign in to view or create active support tickets.</p>
        ) : (
          <div style={{ display: 'grid', gap: '12px', marginTop: '14px' }}>
            {tickets.slice(0, 6).map((t) => (
              <div key={t._id} style={{
                padding: '12px 16px',
                borderRadius: '8px',
                background: '#0f172a',
                border: '1px solid #1e293b',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div>
                  <strong>{t.title}</strong>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>{t.description}</p>
                </div>
                <span style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  background: '#1e293b',
                  color: '#93c5fd',
                }}>
                  {t.status || 'open'} • {t.priority || 'medium'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
