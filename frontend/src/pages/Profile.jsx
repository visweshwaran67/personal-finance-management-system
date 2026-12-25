import React from 'react';
import { ShieldCheck, Sun, Moon, LogOut, User, Mail, Hash } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const Profile = () => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const usernameInitial = user?.username ? user.username.charAt(0).toUpperCase() : 'U';

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div className="dashboard-welcome">
        <div>
          <h2 className="welcome-title">Account & Preferences</h2>
          <p className="welcome-subtitle">
            Manage your session and interface appearance settings.
          </p>
        </div>
      </div>

      {/* Profile Overview Card */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 'var(--radius-full)',
              background: 'linear-gradient(135deg, #635BFF 0%, #101828 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              flexShrink: 0,
            }}
          >
            {usernameInitial}
          </div>

          <div style={{ flex: 1, minWidth: 180 }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {user?.username || 'User'}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
              <span className="badge badge-indigo">
                <User size={12} />
                <span>{user?.role || 'USER'}</span>
              </span>
              <span className="badge badge-cash">
                <ShieldCheck size={12} />
                <span>JWT Session Active</span>
              </span>
            </div>
          </div>

          <button type="button" onClick={logout} className="btn btn-secondary" style={{ color: 'var(--danger)' }}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Account Details */}
        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-color)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Hash size={16} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>User ID</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {user?.id ?? '—'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <User size={16} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Username</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {user?.username || '—'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Mail size={16} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Email</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {user?.email || 'Not provided'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Appearance Settings Card */}
      <div className="card">
        <div className="section-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h3 className="section-title">Appearance</h3>
            <p className="section-subtitle">Choose your preferred color theme for FinanceFlow</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <button
            type="button"
            onClick={() => setTheme('light')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              border: `2px solid ${theme === 'light' ? 'var(--primary)' : 'var(--border-color)'}`,
              backgroundColor: theme === 'light' ? 'var(--primary-subtle)' : 'var(--bg-surface)',
              textAlign: 'left',
              transition: 'all var(--transition-fast)',
            }}
          >
            <Sun size={20} color={theme === 'light' ? 'var(--primary)' : 'var(--text-muted)'} />
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Light Theme</div>
              <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>Crisp fintech daylight canvas</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              border: `2px solid ${theme === 'dark' ? 'var(--primary)' : 'var(--border-color)'}`,
              backgroundColor: theme === 'dark' ? 'var(--primary-subtle)' : 'var(--bg-surface)',
              textAlign: 'left',
              transition: 'all var(--transition-fast)',
            }}
          >
            <Moon size={20} color={theme === 'dark' ? 'var(--primary)' : 'var(--text-muted)'} />
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Dark Theme</div>
              <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>Low-glare slate night mode</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
