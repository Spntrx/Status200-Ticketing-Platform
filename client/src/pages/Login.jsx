import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../api';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onLogin(data.token, data.user || { email });
      navigate('/tickets');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '48px auto', padding: '0 20px' }}>
      <div className="card">
        <h2>Sign In</h2>
        {error && <p style={{ color: '#f87171' }}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px', marginTop: '14px' }}>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" className="btn-primary">Sign In</button>
        </form>
        <p style={{ marginTop: '14px', fontSize: '14px', color: '#94a3b8' }}>
          Need an account? <Link to="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
