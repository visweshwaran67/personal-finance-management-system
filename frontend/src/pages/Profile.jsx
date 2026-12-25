import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
  User,
  Mail,
  Hash,
  Calendar,
  Loader2,
  AlertCircle,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Toast from '../components/Toast';
import { formatDisplayDate } from '../utils/date';

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

export const Profile = () => {
  const { user, updateUsername, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const [usernameInput, setUsernameInput] = useState(user?.username || '');
  const [fieldError, setFieldError] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setUsernameInput(user?.username || '');
  }, [user?.username]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const currentUsername = user?.username || '';
  const trimmedInput = usernameInput.trim();
  const hasChanges = trimmedInput !== currentUsername;

  const validateUsername = (value) => {
    if (!value) {
      return 'Username is required.';
    }
    if (value.length < 3 || value.length > 50) {
      return 'Username must be between 3 and 50 characters.';
    }
    if (!USERNAME_PATTERN.test(value)) {
      return 'Username can only contain letters, numbers, dots, underscores, and hyphens.';
    }
    return null;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setApiError(null);

    const validationErr = validateUsername(trimmedInput);
    if (validationErr) {
      setFieldError(validationErr);
      return;
    }

    setIsSaving(true);
    try {
      await updateUsername(trimmedInput);
      setFieldError(null);
      showToast('Username updated successfully!');
    } catch (err) {
      setApiError(
        err.normalizedMessage || 'Failed to update username. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setUsernameInput(currentUsername);
    setFieldError(null);
    setApiError(null);
  };

  const usernameInitial = currentUsername ? currentUsername.charAt(0).toUpperCase() : 'U';
  const createdDisplay = user?.createdAt
    ? formatDisplayDate(String(user.createdAt).split('T')[0])
    : 'Existing account';

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {toast && (
        <div className="toast-container">
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        </div>
      )}

      <div className="dashboard-welcome">
        <div>
          <h2 className="welcome-title">Profile Settings</h2>
          <p className="welcome-subtitle">
            Manage your account identity, view account details, and customize appearance.
          </p>
        </div>
      </div>

      {/* Profile Overview & Username Update Card */}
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
              {currentUsername || 'User'}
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

        {/* Account Metadata Strip */}
        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-color)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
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
            <Mail size={16} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Email (Read-only)</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {user?.email || 'Not provided'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Calendar size={16} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Member Since</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {createdDisplay}
              </div>
            </div>
          </div>
        </div>

        {/* Editable Username Form */}
        <form
          onSubmit={handleSave}
          noValidate
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border-color)',
          }}
        >
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
            Edit Username
          </h4>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Your username is displayed on your dashboard, navigation bar, and profile.
          </p>

          {apiError && (
            <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{apiError}</span>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="profile-username">
                Username <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                id="profile-username"
                type="text"
                className={`form-control ${fieldError ? 'error' : ''}`}
                value={usernameInput}
                onChange={(e) => {
                  setUsernameInput(e.target.value);
                  if (fieldError) setFieldError(null);
                  if (apiError) setApiError(null);
                }}
                placeholder="Enter your username"
                disabled={isSaving}
                maxLength={50}
              />
              {fieldError && <span className="form-error">{fieldError}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="profile-email">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                className="form-control"
                value={user?.email || 'Not provided'}
                readOnly
                disabled
                style={{ opacity: 0.72, cursor: 'not-allowed' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!hasChanges || isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check size={16} />
                  <span>Save Changes</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={!hasChanges || isSaving}
            >
              <X size={16} />
              <span>Cancel</span>
            </button>
          </div>
        </form>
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
