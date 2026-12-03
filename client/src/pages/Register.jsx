import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../api';

export default function Register({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      if (data.token) {
        onLogin(data.token, data.user || { name, email });
        navigate('/tickets');
      } else {
        navigate('/signin');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '48px auto', padding: '0 20px' }}>
      <div className="card">
        <h2>Sign Up</h2>
        {error && <p style={{ color: '#f87171' }}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px', marginTop: '14px' }}>
          <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" className="btn-primary">Create Account</button>
        </form>
        <p style={{ marginTop: '14px', fontSize: '14px', color: '#94a3b8' }}>
          Already registered? <Link to="/signin">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
