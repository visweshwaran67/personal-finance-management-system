import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  User,
  Wallet,
  Loader2,
  AlertCircle,
  TrendingUp,
  ShieldCheck,
  Receipt,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect target after login (or default to /dashboard)
  const from = location.state?.from?.pathname || '/dashboard';
  const registeredMessage = location.state?.registeredMessage;

  const validate = () => {
    const errs = {};
    if (!username.trim()) {
      errs.username = 'Email or username is required';
    }
    if (!password) {
      errs.password = 'Password is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await login(username.trim(), password);
      // Navigate to dashboard upon successful login
      navigate(from, { replace: true });
    } catch (err) {
      if (err.normalizedMessage) {
        setApiError(err.normalizedMessage);
      } else if (err.response?.status === 401) {
        setApiError('Invalid username or password. Please verify your credentials.');
      } else if (err.isNetworkError) {
        setApiError(err.message);
      } else {
        setApiError('Login failed. Please verify your credentials or server status.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-split-page">
      {/* Left Desktop Branding Panel */}
      <section className="auth-brand-panel" aria-label="FinanceFlow Overview">
        <div className="auth-bg-orb auth-bg-orb-1" aria-hidden="true" />
        <div className="auth-bg-orb auth-bg-orb-2" aria-hidden="true" />

        <div className="auth-brand-top">
          <div className="auth-brand-icon">
            <Wallet size={21} />
          </div>
          <span>FinanceFlow</span>
        </div>

        <div className="auth-brand-content">
          <h1 className="auth-hero-title">Your Money. Your Control.</h1>
          <p className="auth-hero-subtitle">
            Track expenses, understand your spending, and build better financial habits.
          </p>

          {/* Abstract Financial Analytics Visual */}
          <div className="auth-visual-card" aria-hidden="true">
            <div className="auth-visual-header">
              <span>Spending Overview</span>
              <span style={{ color: '#6EE7B7' }}>Live Sync</span>
            </div>
            <svg viewBox="0 0 360 72" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <defs>
                <linearGradient id="authSparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#635BFF" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#635BFF" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 4 56 L 56 44 L 108 50 L 160 28 L 212 34 L 264 16 L 316 24 L 356 10 L 356 72 L 4 72 Z"
                fill="url(#authSparkGrad)"
              />
              <path
                d="M 4 56 L 56 44 L 108 50 L 160 28 L 212 34 L 264 16 L 316 24 L 356 10"
                fill="none"
                stroke="#A5B4FC"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="264" cy="16" r="4" fill="#FFFFFF" stroke="#635BFF" strokeWidth="2.5" />
              <circle cx="356" cy="10" r="4" fill="#FFFFFF" stroke="#16A36A" strokeWidth="2.5" />
            </svg>
            <div className="auth-visual-pills">
              <span className="auth-visual-pill">GPay / UPI</span>
              <span className="auth-visual-pill">Cash</span>
              <span className="auth-visual-pill">Date-Wise Totals</span>
            </div>
          </div>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <Receipt size={16} />
              </div>
              <span>Smart Expense Tracking</span>
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <TrendingUp size={16} />
              </div>
              <span>Financial Insights</span>
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <ShieldCheck size={16} />
              </div>
              <span>Better Money Management</span>
            </div>
          </div>
        </div>

        <div className="auth-brand-footer">
          Personal Finance Management System
        </div>
      </section>

      {/* Right Login Form Panel */}
      <section className="auth-form-panel">
        {/* Compact Mobile Branding Header */}
        <div className="auth-mobile-brand">
          <div className="auth-logo" style={{ marginBottom: '0.85rem' }}>
            <Wallet size={24} />
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            FinanceFlow
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Your Money. Your Control.
          </div>
        </div>

        <div className="auth-form-card">
          <div style={{ marginBottom: '1.75rem' }}>
            <h2 className="auth-title" style={{ textAlign: 'left' }}>Welcome back</h2>
            <p className="auth-subtitle" style={{ textAlign: 'left' }}>
              Sign in to your account to manage and analyze your expenses.
            </p>
          </div>

          {registeredMessage && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{registeredMessage}</span>
            </div>
          )}

          {apiError && (
            <div className="alert alert-danger">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="username">
                Email or Username
              </label>
              <div className="auth-input-icon-wrap">
                <User size={17} className="auth-input-icon" />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  className={`form-control auth-form-control ${errors.username ? 'error' : ''}`}
                  placeholder="Enter your email or username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors({ ...errors, username: null });
                  }}
                  disabled={isSubmitting}
                  autoFocus
                />
              </div>
              {errors.username && <span className="form-error">{errors.username}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <div className="input-password-wrapper auth-input-icon-wrap">
                <Lock size={17} className="auth-input-icon" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`form-control auth-form-control ${errors.password ? 'error' : ''}`}
                  style={{ paddingRight: '2.5rem' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: null });
                  }}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex="-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem', height: '44px' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            Don't have an account?{' '}
            <Link to="/register">Create an account</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;
