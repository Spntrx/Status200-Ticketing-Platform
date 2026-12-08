import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';

export default function MyProfile({ user, onUpdateUser, onLogout }) {
  const [profile, setProfile] = useState(user || {});
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    apiFetch('/api/auth/me')
      .then((data) => {
        const u = data.user || data;
        setProfile(u);
        setName(u.name || '');
        setEmail(u.email || '');
      })
      .catch(() => {});
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const id = profile._id || profile.id;
      const updated = await apiFetch(`/api/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name, email }),
      });
      const u = updated.user || updated;
      setProfile(u);
      onUpdateUser(u);
      setMsg('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your account?')) return;
    try {
      const id = profile._id || profile.id;
      await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
      onLogout();
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page page-md">
      <div className="card">
        <h2>My Profile</h2>
        <p className="text-muted text-small">Role: {profile.role || 'user'}</p>
        {msg && <p className="success-text">{msg}</p>}
        {error && <p className="error-text">{error}</p>}

        <form onSubmit={handleUpdate} className="form-stack">
          <label>Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>

        <hr className="divider" />
        <button onClick={handleDelete} className="btn-danger">
          Delete My Account
        </button>
      </div>
    </div>
  );
}
