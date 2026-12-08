import { NavLink, useNavigate } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleSignOut = () => {
    onLogout();
    navigate('/');
  };

  // NavLink adds the "active" class to the current page's link automatically
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-mark">200</span>
        <strong className="brand-name">Status 200</strong>
      </div>

      <div className="nav-links">
        <NavLink to="/" end className="nav-link">Home</NavLink>
        <NavLink to="/users" className="nav-link">Users</NavLink>

        {user ? (
          <>
            <NavLink to="/tickets" className="nav-link">Tickets</NavLink>
            <NavLink to="/profile" className="nav-link">My Profile</NavLink>
            <button onClick={handleSignOut} className="btn-outline-danger">
              Sign Out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/signup" className="nav-link">Sign Up</NavLink>
            <NavLink to="/signin" className="nav-link">Sign In</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
