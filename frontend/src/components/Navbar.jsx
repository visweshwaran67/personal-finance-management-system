import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Calendar, Sun, Moon, ChevronDown, UserCircle, LogOut } from 'lucide-react';
import { getCurrentDateFormatted } from '../utils/date';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const Navbar = ({ onToggleSidebar, title = 'Dashboard' }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const currentDate = getCurrentDateFormatted();
  const usernameInitial = user?.username ? user.username.charAt(0).toUpperCase() : 'U';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>
        <h1 className="navbar-title">{title}</h1>
      </div>

      <div className="navbar-right">
        <div className="navbar-date-badge" title="Current date">
          <Calendar size={14} color="var(--primary)" />
          <span>{currentDate}</span>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="theme-toggle-btn"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* User Avatar Dropdown */}
        <div className="navbar-user-menu" ref={menuRef}>
          <button
            type="button"
            className="navbar-avatar-link"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="User account menu"
          >
            <span className="navbar-avatar-circle">{usernameInitial}</span>
            <span className="navbar-avatar-name">{user?.username || 'User'}</span>
            <ChevronDown size={14} className="navbar-avatar-caret" />
          </button>

          {menuOpen && (
            <div className="navbar-dropdown" role="menu">
              <div className="navbar-dropdown-header">
                <div className="navbar-dropdown-name">{user?.username || 'User'}</div>
                <div className="navbar-dropdown-role">{user?.role || 'USER'}</div>
              </div>

              <button
                type="button"
                className="navbar-dropdown-item"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/profile');
                }}
              >
                <UserCircle size={16} />
                <span>Profile & Preferences</span>
              </button>

              <button
                type="button"
                className="navbar-dropdown-item"
                role="menuitem"
                onClick={() => {
                  toggleTheme();
                }}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </button>

              <div className="navbar-dropdown-divider" />

              <button
                type="button"
                className="navbar-dropdown-item danger"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
