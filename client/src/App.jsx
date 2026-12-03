import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Users from './pages/Users';
import MyProfile from './pages/MyProfile';
import Tickets from './pages/Tickets';
import { getStoredUser, getToken } from './api';

export default function App() {
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() || { email: 'user' } : null));

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleUpdateUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/users" element={<Users />} />
        <Route path="/signin" element={<Login onLogin={handleLogin} />} />
        <Route path="/signup" element={<Register onLogin={handleLogin} />} />
        <Route path="/tickets" element={user ? <Tickets /> : <Navigate to="/signin" />} />
        <Route
          path="/profile"
          element={user ? <MyProfile user={user} onUpdateUser={handleUpdateUser} onLogout={handleLogout} /> : <Navigate to="/signin" />}
        />
      </Routes>
    </BrowserRouter>
  );
}
