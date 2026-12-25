import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Pencil,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Toast from '../components/Toast';
import { formatDisplayDate } from '../utils/date';

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(pwd) {
  if (!pwd) return { score: 0, label: '', color: 'var(--border-color)' };
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd) || /[^a-zA-Z0-9]/.test(pwd)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'var(--danger)' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'var(--warning)' };
  if (score === 3) return { score: 3, label: 'Good', color: 'var(--info)' };
  return { score: 4, label: 'Strong', color: 'var(--success)' };
}

export const Profile = () => {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);

  // Personal Information State
  const [usernameInput, setUsernameInput] = useState(user?.username || '');
  const [emailInput, setEmailInput] = useState(user?.email || '');
  const [emailAuthPassword, setEmailAuthPassword] = useState('');
  const [showEmailAuthPassword, setShowEmailAuthPassword] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [profileApiError, setProfileApiError] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Password Management State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdApiError, setPwdApiError] = useState(null);
  const [isSavingPwd, setIsSavingPwd] = useState(false);

  const [toast, setToast] = useState(null);

  useEffect(() => {
    setUsernameInput(user?.username || '');
    setEmailInput(user?.email || '');
  }, [user?.username, user?.email]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const currentUsername = user?.username || '';
  const currentEmail = user?.email || '';
  const trimmedUsername = usernameInput.trim();
  const normalizedEmail = emailInput.trim().toLowerCase();

  const usernameChanged = trimmedUsername !== currentUsername;
  const emailChanged = normalizedEmail !== (currentEmail || '').toLowerCase();
  const hasProfileChanges = usernameChanged || emailChanged;

  const startEditing = () => {
    setUsernameInput(currentUsername);
    setEmailInput(currentEmail);
    setEmailAuthPassword('');
    setProfileErrors({});
    setProfileApiError(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPwdErrors({});
    setPwdApiError(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setUsernameInput(currentUsername);
    setEmailInput(currentEmail);
    setEmailAuthPassword('');
    setProfileErrors({});
    setProfileApiError(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPwdErrors({});
    setPwdApiError(null);
    setIsEditing(false);
  };

  const validateProfile = () => {
    const errs = {};
    if (!trimmedUsername) {
      errs.username = 'Username is required.';
    } else if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
      errs.username = 'Username must be between 3 and 50 characters.';
    } else if (!USERNAME_PATTERN.test(trimmedUsername)) {
      errs.username = 'Only letters, numbers, dots, underscores, and hyphens are allowed.';
    }

    if (!normalizedEmail) {
      errs.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (emailChanged && !emailAuthPassword) {
      errs.emailAuthPassword = 'Current password is required to change your email address.';
    }

    setProfileErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileApiError(null);
    if (!validateProfile()) return;

    setIsSavingProfile(true);
    try {
      await updateProfile({
        username: trimmedUsername,
        email: normalizedEmail,
        currentPassword: emailChanged ? emailAuthPassword : null,
      });
      setEmailAuthPassword('');
      setIsEditing(false);
      showToast(
        emailChanged
          ? 'Profile updated! Your new email is saved (pending verification).'
          : 'Profile updated successfully!'
      );
    } catch (err) {
      setProfileApiError(
        err.normalizedMessage || 'Failed to update profile. Please check your inputs.'
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const validatePasswordForm = () => {
    const errs = {};
    if (!currentPassword) {
      errs.currentPassword = 'Current password is required.';
    }
    if (!newPassword) {
      errs.newPassword = 'New password is required.';
    } else if (newPassword.length < 4) {
      errs.newPassword = 'New password must be at least 4 characters.';
    }
    if (!confirmNewPassword) {
      errs.confirmNewPassword = 'Please confirm your new password.';
    } else if (newPassword !== confirmNewPassword) {
      errs.confirmNewPassword = 'Passwords do not match.';
    }
    setPwdErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdApiError(null);
    if (!validatePasswordForm()) return;

    setIsSavingPwd(true);
    try {
      await changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      navigate('/login', {
        replace: true,
        state: {
          registeredMessage: 'Password updated successfully! Please sign in with your new password.',
        },
      });
    } catch (err) {
      setPwdApiError(
        err.normalizedMessage || 'Failed to update password. Please verify your current password.'
      );
    } finally {
      setIsSavingPwd(false);
    }
  };

  const strength = getPasswordStrength(newPassword);
  const usernameInitial = currentUsername ? currentUsername.charAt(0).toUpperCase() : 'U';
  const createdDisplay = user?.createdAt
    ? formatDisplayDate(String(user.createdAt).split('T')[0])
    : 'Existing account';

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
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
          <h2 className="welcome-title">Account & Profile Settings</h2>
          <p className="welcome-subtitle">
            View your account details, update your profile, and manage password security.
          </p>
        </div>

        {!isEditing && (
          <button type="button" onClick={startEditing} className="btn btn-primary">
            <Pencil size={15} />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {/* Read-Only Account Overview Card */}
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
                <span>Account Active</span>
              </span>
            </div>
          </div>

          <button type="button" onClick={logout} className="btn btn-secondary" style={{ color: 'var(--danger)' }}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Read-Only Details Grid */}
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
            <User size={16} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Username</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {currentUsername || '—'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Mail size={16} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Email</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {currentEmail || 'Not set'}
                </span>
                {currentEmail && (
                  <span className="badge badge-muted" style={{ fontSize: '0.68rem', padding: '0.1rem 0.45rem' }}>
                    {user?.emailVerified ? 'Verified' : 'Unverified'}
                  </span>
                )}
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
      </div>

      {/* Edit Profile Mode (Personal Info + Password Management) */}
      {isEditing && (
        <>
          {/* Section 1: Personal Information */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="section-header" style={{ marginBottom: '1rem' }}>
              <div>
                <h3 className="section-title">Personal Information</h3>
                <p className="section-subtitle">
                  Update your username or registered email address. Changing email requires your current password.
                </p>
              </div>
            </div>

            {profileApiError && (
              <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{profileApiError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} noValidate>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="edit-username">
                    Username <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    id="edit-username"
                    type="text"
                    className={`form-control ${profileErrors.username ? 'error' : ''}`}
                    value={usernameInput}
                    onChange={(e) => {
                      setUsernameInput(e.target.value);
                      if (profileErrors.username) setProfileErrors({ ...profileErrors, username: null });
                    }}
                    disabled={isSavingProfile}
                    maxLength={50}
                  />
                  {profileErrors.username && <span className="form-error">{profileErrors.username}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="edit-email">
                    Email Address <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    id="edit-email"
                    type="email"
                    className={`form-control ${profileErrors.email ? 'error' : ''}`}
                    value={emailInput}
                    onChange={(e) => {
                      setEmailInput(e.target.value);
                      if (profileErrors.email) setProfileErrors({ ...profileErrors, email: null });
                    }}
                    placeholder="Enter your email address"
                    disabled={isSavingProfile}
                  />
                  {profileErrors.email && <span className="form-error">{profileErrors.email}</span>}
                </div>
              </div>

              {emailChanged && (
                <div className="form-group">
                  <label className="form-label" htmlFor="email-auth-password">
                    Current Password <span style={{ color: 'var(--danger)' }}>*</span>{' '}
                    <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>
                      (Required to confirm email change)
                    </span>
                  </label>
                  <div className="input-password-wrapper">
                    <input
                      id="email-auth-password"
                      type={showEmailAuthPassword ? 'text' : 'password'}
                      className={`form-control ${profileErrors.emailAuthPassword ? 'error' : ''}`}
                      style={{ paddingRight: '2.5rem' }}
                      placeholder="Enter your current password"
                      value={emailAuthPassword}
                      onChange={(e) => {
                        setEmailAuthPassword(e.target.value);
                        if (profileErrors.emailAuthPassword) {
                          setProfileErrors({ ...profileErrors, emailAuthPassword: null });
                        }
                      }}
                      disabled={isSavingProfile}
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowEmailAuthPassword(!showEmailAuthPassword)}
                      tabIndex="-1"
                      aria-label={showEmailAuthPassword ? 'Hide password' : 'Show password'}
                    >
                      {showEmailAuthPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {profileErrors.emailAuthPassword && (
                    <span className="form-error">{profileErrors.emailAuthPassword}</span>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!hasProfileChanges || isSavingProfile}
                >
                  {isSavingProfile ? (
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
                  onClick={cancelEditing}
                  disabled={isSavingProfile || isSavingPwd}
                >
                  <X size={16} />
                  <span>Cancel</span>
                </button>
              </div>
            </form>
          </div>

          {/* Section 2: Password Management */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="section-header" style={{ marginBottom: '1rem' }}>
              <div>
                <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Lock size={18} color="var(--primary)" />
                  <span>Password Management</span>
                </h3>
                <p className="section-subtitle">
                  Changing your password will invalidate active sessions and require you to sign in again.
                </p>
              </div>
            </div>

            {pwdApiError && (
              <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{pwdApiError}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="pwd-current">
                  Current Password <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <div className="input-password-wrapper">
                  <input
                    id="pwd-current"
                    type={showCurrentPwd ? 'text' : 'password'}
                    autoComplete="current-password"
                    className={`form-control ${pwdErrors.currentPassword ? 'error' : ''}`}
                    style={{ paddingRight: '2.5rem' }}
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      if (pwdErrors.currentPassword) setPwdErrors({ ...pwdErrors, currentPassword: null });
                    }}
                    disabled={isSavingPwd}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowCurrentPwd(!showCurrentPwd)}
                    tabIndex="-1"
                    aria-label={showCurrentPwd ? 'Hide password' : 'Show password'}
                  >
                    {showCurrentPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {pwdErrors.currentPassword && <span className="form-error">{pwdErrors.currentPassword}</span>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="pwd-new">
                    New Password <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <div className="input-password-wrapper">
                    <input
                      id="pwd-new"
                      type={showNewPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`form-control ${pwdErrors.newPassword ? 'error' : ''}`}
                      style={{ paddingRight: '2.5rem' }}
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (pwdErrors.newPassword) setPwdErrors({ ...pwdErrors, newPassword: null });
                      }}
                      disabled={isSavingPwd}
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowNewPwd(!showNewPwd)}
                      tabIndex="-1"
                      aria-label={showNewPwd ? 'Hide password' : 'Show password'}
                    >
                      {showNewPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {newPassword && (
                    <div style={{ marginTop: '0.35rem' }}>
                      <div className="progress-track" style={{ height: '6px' }}>
                        <div
                          className="progress-fill"
                          style={{
                            width: `${(strength.score / 4) * 100}%`,
                            backgroundColor: strength.color,
                          }}
                        />
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: strength.color }}>
                        Password strength: {strength.label}
                      </span>
                    </div>
                  )}
                  {pwdErrors.newPassword && <span className="form-error">{pwdErrors.newPassword}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="pwd-confirm">
                    Confirm New Password <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <div className="input-password-wrapper">
                    <input
                      id="pwd-confirm"
                      type={showConfirmPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`form-control ${pwdErrors.confirmNewPassword ? 'error' : ''}`}
                      style={{ paddingRight: '2.5rem' }}
                      placeholder="Confirm new password"
                      value={confirmNewPassword}
                      onChange={(e) => {
                        setConfirmNewPassword(e.target.value);
                        if (pwdErrors.confirmNewPassword) setPwdErrors({ ...pwdErrors, confirmNewPassword: null });
                      }}
                      disabled={isSavingPwd}
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                      tabIndex="-1"
                      aria-label={showConfirmPwd ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {pwdErrors.confirmNewPassword && (
                    <span className="form-error">{pwdErrors.confirmNewPassword}</span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!currentPassword && !newPassword && !confirmNewPassword ? true : isSavingPwd}
                >
                  {isSavingPwd ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <Lock size={15} />
                      <span>Update Password</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={cancelEditing}
                  disabled={isSavingPwd}
                >
                  <X size={16} />
                  <span>Cancel</span>
                </button>
              </div>
            </form>
          </div>
        </>
      )}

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
