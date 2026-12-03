import { useEffect, useState } from 'react';
import { apiFetch } from '../api';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/users')
      .then((data) => setUsers(Array.isArray(data) ? data : data.users || []))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div style={{ maxWidth: '820px', margin: '32px auto', padding: '0 20px' }}>
      <div className="card">
        <h2>Platform Users ({users.length})</h2>
        {error && <p style={{ color: '#f87171' }}>{error}</p>}
        <div style={{ display: 'grid', gap: '10px', marginTop: '16px' }}>
          {users.map((u) => (
            <div key={u._id} style={{
              padding: '12px 16px',
              borderRadius: '8px',
              background: '#0f172a',
              border: '1px solid #1e293b',
              display: 'flex',
              justifyContent: 'space-between',
            }}>
              <div>
                <strong>{u.name || 'User'}</strong>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>{u.email}</div>
              </div>
              <span style={{ color: '#93c5fd', fontSize: '13px' }}>{u.role || 'user'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
