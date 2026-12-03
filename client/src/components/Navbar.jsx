import { NavLink, useNavigate } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const linkStyle = ({ isActive }) => ({
    padding: '8px 14px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: isActive ? '700' : '500',
    color: isActive ? '#ffffff' : '#cbd5e1',
    backgroundColor: isActive ? '#2563eb' : 'transparent',
  });

  const handleSignOut = () => {
    onLogout();
    navigate('/');
  };

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '14px 28px',
      backgroundColor: '#0f172a',
      borderBottom: '1px solid #1e293b',
      flexWrap: 'wrap',
      gap: '12px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{
          background: '#2563eb',
          color: '#fff',
          fontWeight: '800',
          padding: '4px 10px',
          borderRadius: '6px',
          fontSize: '14px',
        }}>
          200
        </span>
        <strong style={{ color: '#f8fafc', fontSize: '18px' }}>Status 200</strong>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <NavLink to="/" end style={linkStyle}>Home</NavLink>
        <NavLink to="/users" style={linkStyle}>Users</NavLink>

        {user ? (
          <>
            <NavLink to="/tickets" style={linkStyle}>Tickets</NavLink>
            <NavLink to="/profile" style={linkStyle}>My Profile</NavLink>
            <button
              onClick={handleSignOut}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: '1px solid #ef4444',
                background: 'transparent',
                color: '#fca5a5',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              Sign Out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/signup" style={linkStyle}>Sign Up</NavLink>
            <NavLink to="/signin" style={linkStyle}>Sign In</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
