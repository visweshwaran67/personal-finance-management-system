import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Calendar, Sun, Moon } from 'lucide-react';
import { getCurrentDateFormatted } from '../utils/date';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const Navbar = ({ onToggleSidebar, title = 'Dashboard' }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const currentDate = getCurrentDateFormatted();
  const usernameInitial = user?.username ? user.username.charAt(0).toUpperCase() : 'U';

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

        <Link
          to="/profile"
          className="navbar-avatar-link"
          title="View profile & preferences"
          aria-label="View profile and preferences"
        >
          <span className="navbar-avatar-circle">{usernameInitial}</span>
          <span className="navbar-avatar-name">{user?.username || 'User'}</span>
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
