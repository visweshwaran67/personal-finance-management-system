import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  BarChart3,
  UserCircle,
  PlusCircle,
  LogOut,
  Wallet,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = ({ isOpen, onClose, isCollapsed, onToggleCollapse }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  const handleQuickAdd = () => {
    onClose();
    navigate('/expenses?add=1');
  };

  const usernameInitial = user?.username ? user.username.charAt(0).toUpperCase() : 'U';

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}
        aria-label="Main Navigation"
      >
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Wallet size={19} />
            </div>
            {!isCollapsed && <span>FinanceFlow</span>}
          </div>

          {!isCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="sidebar-collapse-btn"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={15} />
            </button>
          )}

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            className="mobile-menu-btn"
            style={{ display: isOpen ? 'flex' : 'none' }}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {isCollapsed && (
          <div className="sidebar-expand-row">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="sidebar-collapse-btn"
              style={{ display: 'inline-flex' }}
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen size={15} />
            </button>
          </div>
        )}

        <nav className="sidebar-nav">
          <div className="nav-section-label">Overview</div>

          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
            title="Dashboard"
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/expenses"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
            title="Transactions"
          >
            <Receipt size={18} />
            <span>Transactions</span>
          </NavLink>

          <NavLink
            to="/analytics"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
            title="Analytics"
          >
            <BarChart3 size={18} />
            <span>Analytics</span>
          </NavLink>

          <div className="nav-section-label" style={{ marginTop: '0.75rem' }}>
            Account
          </div>

          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
            title="Profile & Preferences"
          >
            <UserCircle size={18} />
            <span>Profile</span>
          </NavLink>

          <button
            type="button"
            onClick={handleQuickAdd}
            className="sidebar-quick-add"
            title="Add Expense"
          >
            <PlusCircle size={17} />
            <span>Add Expense</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar" title={user?.username || 'User'}>
              {usernameInitial}
            </div>
            <div className="user-details">
              <p className="user-name">{user?.username || 'User'}</p>
              <span className="user-role-badge">{user?.role || 'USER'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="logout-btn"
            title="Sign out of your account"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
