import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './ProfileIcon.css';

const ProfileIcon = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  
  const username = localStorage.getItem('username') || 'User';
  const initial = username.trim().match(/[A-Za-z]/)?.[0]?.toUpperCase() || 'U';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const navigateToProfile = () => {
    setIsOpen(false);
    navigate('/profile');
  };

  return (
    <div className="profile-icon-wrapper" ref={dropdownRef}>
      <button
        type="button"
        className="profile-icon"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open profile menu"
        aria-expanded={isOpen}
      >
        <span>{initial}</span>
      </button>

      {isOpen && (
        <div className="profile-dropdown">
          <div className="profile-dropdown-header">
            <span className="profile-dropdown-avatar">{initial}</span>
            <span>
              <strong>{username}</strong>
              <small>Account menu</small>
            </span>
          </div>
          <div className="dropdown-item" onClick={navigateToProfile}>
            <span className="dropdown-icon" aria-hidden="true">👤</span>
            My Profile
          </div>
          <Link to="/my-bookings" className="dropdown-item">
            <span className="dropdown-icon" aria-hidden="true">📅</span>
            My Bookings
          </Link>
          <div className="dropdown-divider"></div>
          <button onClick={handleLogout} className="dropdown-item logout">
            <span className="dropdown-icon" aria-hidden="true">↪</span>
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileIcon;
