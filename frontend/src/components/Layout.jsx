import React, { useState } from 'react';
import { Outlet, useLocation, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Receipt, Plus, BarChart3, UserCircle } from 'lucide-react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const getPageTitle = (pathname) => {
    if (pathname.startsWith('/expenses')) return 'Transactions';
    if (pathname.startsWith('/analytics')) return 'Analytics';
    if (pathname.startsWith('/profile')) return 'Profile & Preferences';
    if (pathname.startsWith('/dashboard')) return 'Dashboard';
    return 'FinanceFlow';
  };

  return (
    <div className="app-container">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
      />

      <div className="main-wrapper">
        <Navbar
          title={getPageTitle(location.pathname)}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        <main className="main-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={19} />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/expenses"
          className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}
        >
          <Receipt size={19} />
          <span>History</span>
        </NavLink>

        <button
          type="button"
          className="mobile-bottom-add"
          onClick={() => navigate('/expenses?add=1')}
          aria-label="Add Expense"
          title="Add Expense"
        >
          <Plus size={22} />
        </button>

        <NavLink
          to="/analytics"
          className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}
        >
          <BarChart3 size={19} />
          <span>Analytics</span>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}
        >
          <UserCircle size={19} />
          <span>Profile</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Layout;
