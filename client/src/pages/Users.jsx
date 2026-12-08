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
    <div className="page page-lg">
      <div className="card">
        <h2>Platform Users ({users.length})</h2>
        {error && <p className="error-text">{error}</p>}
        <div className="list">
          {users.map((u) => (
            <div key={u._id} className="list-item">
              <div>
                <strong>{u.name || 'User'}</strong>
                <div className="item-desc">{u.email}</div>
              </div>
              <span className="badge">{u.role || 'user'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
