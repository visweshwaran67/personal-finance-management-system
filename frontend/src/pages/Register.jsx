import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  User,
  Mail,
  Wallet,
  Loader2,
  AlertCircle,
  TrendingUp,
  ShieldCheck,
  Receipt,
  ArrowRight,
} from 'lucide-react';
import { authApi } from '../api/authApi';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const validate = () => {
    const errs = {};

    if (!formData.username.trim()) {
      errs.username = 'Username is required';
    } else if (formData.username.trim().length < 3) {
      errs.username = 'Username must be at least 3 characters';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errs.password = 'Password is required';
    } else if (formData.password.length < 4) {
      errs.password = 'Password must be at least 4 characters';
    }

    if (!formData.confirmPassword) {
      errs.confirmPassword = 'Confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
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
      // Call POST /api/auth/register without passing role; backend assigns USER
      await authApi.register({
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      navigate('/login', {
        replace: true,
        state: {
          registeredMessage: 'Account created successfully! Please sign in with your email and password.',
        },
      });
    } catch (err) {
      if (err.normalizedMessage) {
        setApiError(err.normalizedMessage);
      } else if (err.response?.status === 409) {
        setApiError('Username or email is already registered.');
      } else if (err.isNetworkError) {
        setApiError(err.message);
      } else {
        setApiError('Registration failed. Please check the details and try again.');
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

          <div className="auth-visual-card" aria-hidden="true">
            <div className="auth-visual-header">
              <span>Spending Overview</span>
              <span style={{ color: '#6EE7B7' }}>Live Sync</span>
            </div>
            <svg viewBox="0 0 360 72" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <defs>
                <linearGradient id="regSparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#635BFF" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#635BFF" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 4 56 L 56 44 L 108 50 L 160 28 L 212 34 L 264 16 L 316 24 L 356 10 L 356 72 L 4 72 Z"
                fill="url(#regSparkGrad)"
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

      {/* Right Registration Form Panel */}
      <section className="auth-form-panel">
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
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 className="auth-title" style={{ textAlign: 'left' }}>Create your account</h2>
            <p className="auth-subtitle" style={{ textAlign: 'left' }}>
              Get started with FinanceFlow to track and understand your spending.
            </p>
          </div>

          {apiError && (
            <div className="alert alert-danger">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-username">
                Username <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <div className="auth-input-icon-wrap">
                <User size={17} className="auth-input-icon" />
                <input
                  id="reg-username"
                  type="text"
                  autoComplete="username"
                  className={`form-control auth-form-control ${errors.username ? 'error' : ''}`}
                  placeholder="Choose a unique username"
                  value={formData.username}
                  onChange={(e) => {
                    setFormData({ ...formData, username: e.target.value });
                    if (errors.username) setErrors({ ...errors, username: null });
                  }}
                  disabled={isSubmitting}
                  autoFocus
                />
              </div>
              {errors.username && <span className="form-error">{errors.username}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <div className="auth-input-icon-wrap">
                <Mail size={17} className="auth-input-icon" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  className={`form-control auth-form-control ${errors.email ? 'error' : ''}`}
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: null });
                  }}
                  disabled={isSubmitting}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">
                Password <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <div className="input-password-wrapper auth-input-icon-wrap">
                <Lock size={17} className="auth-input-icon" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-control auth-form-control ${errors.password ? 'error' : ''}`}
                  style={{ paddingRight: '2.5rem' }}
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => {
                    setFormData({ ...formData, password: e.target.value });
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

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm-password">
                Confirm Password <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <div className="input-password-wrapper auth-input-icon-wrap">
                <Lock size={17} className="auth-input-icon" />
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-control auth-form-control ${errors.confirmPassword ? 'error' : ''}`}
                  style={{ paddingRight: '2.5rem' }}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => {
                    setFormData({ ...formData, confirmPassword: e.target.value });
                    if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: null });
                  }}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex="-1"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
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
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account?{' '}
            <Link to="/login">Sign in</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Register;
