import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Notifications from './Notifications';
import Logo from './Logo'; // ✅ 1. Import the new Logo component

export default function Navbar() {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuRef]);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <nav className="navbar" ref={menuRef}>
      {/* ✅ 2. Replace the old Link with the new Logo component */}
      <Logo />

      {/* --- Desktop Links --- */}
      <div className="navbar-links">
        {user ? (
          <div className="navbar-actions">
            <Notifications />
            <button onClick={handleLogout} className="btn">
              Logout
            </button>
          </div>
        ) : (
          <div className="navbar-actions">
            <Link to="/login" className="btn">Login</Link>
            <Link to="/register" className="btn primary">Register</Link>
          </div>
        )}
      </div>

      {/* --- Hamburger Button & Mobile Dropdown --- */}
      {user && (
        <div className="hamburger-menu-container">
          <button className="hamburger-btn" onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>

          {isMobileMenuOpen && (
            <div className="mobile-menu-dropdown">
              <Link to="/" onClick={closeMenu}>
                Dashboard
              </Link>
              <button onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}