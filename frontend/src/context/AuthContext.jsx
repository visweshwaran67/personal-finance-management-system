import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

/**
 * Safely parse JWT payload without external dependencies.
 */
function parseJwtPayload(token) {
  if (!token) return null;
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (err) {
    console.error('Failed to parse JWT payload', err);
    return null;
  }
}

function buildUserFromPayload(payload, fallbackUsername = 'User') {
  return {
    id: null,
    username: payload?.sub || fallbackUsername,
    email: payload?.email || null,
    role: payload?.role || 'USER',
    createdAt: null,
  };
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => sessionStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const storedToken = sessionStorage.getItem('token');
    if (storedToken) {
      const payload = parseJwtPayload(storedToken);
      if (payload) {
        return buildUserFromPayload(payload);
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  // Initialize and verify session on initial load
  useEffect(() => {
    const storedToken = sessionStorage.getItem('token');
    if (storedToken) {
      const payload = parseJwtPayload(storedToken);
      if (payload) {
        const now = Math.floor(Date.now() / 1000);
        if (payload.exp && payload.exp < now) {
          sessionStorage.removeItem('token');
          setToken(null);
          setUser(null);
        } else {
          setToken(storedToken);
          setUser(buildUserFromPayload(payload));
        }
      } else {
        sessionStorage.removeItem('token');
        setToken(null);
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  // Hydrate full safe profile (id, username, email, role, createdAt) when authenticated
  useEffect(() => {
    let cancelled = false;
    if (token && !user?.id) {
      authApi
        .getProfile()
        .then((profile) => {
          if (!cancelled && profile) {
            setUser({
              id: profile.id ?? null,
              username: profile.username || user?.username || 'User',
              email: profile.email || null,
              role: profile.role || user?.role || 'USER',
              createdAt: profile.createdAt || null,
            });
          }
        })
        .catch(() => {
          // Keep JWT-derived user state if profile endpoint is temporarily unreachable
        });
    }
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Listen for session expiration events from axios interceptor
  useEffect(() => {
    const handleSessionExpired = () => {
      setToken(null);
      setUser(null);
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => {
      window.removeEventListener('auth:session-expired', handleSessionExpired);
    };
  }, []);

  /**
   * Log in user
   * @param {string} usernameOrEmail
   * @param {string} password
   */
  const login = async (usernameOrEmail, password) => {
    const data = await authApi.login({ username: usernameOrEmail, password });
    if (data && data.token) {
      sessionStorage.setItem('token', data.token);
      setToken(data.token);

      const payload = parseJwtPayload(data.token);
      const authenticatedUser = buildUserFromPayload(payload, usernameOrEmail);
      setUser(authenticatedUser);
      return authenticatedUser;
    } else {
      throw new Error('Authentication succeeded but token was missing from response.');
    }
  };

  /**
   * Update authenticated user's username and refresh JWT in sessionStorage
   * without forcing logout or page reload.
   *
   * @param {string} newUsername
   */
  const updateUsername = async (newUsername) => {
    const updated = await authApi.updateUsername(newUsername);
    if (updated?.token) {
      sessionStorage.setItem('token', updated.token);
      setToken(updated.token);
    }
    const nextUser = {
      id: updated.id ?? user?.id ?? null,
      username: updated.username || newUsername,
      email: updated.email ?? user?.email ?? null,
      role: updated.role || user?.role || 'USER',
      createdAt: updated.createdAt ?? user?.createdAt ?? null,
    };
    setUser(nextUser);
    return nextUser;
  };

  /**
   * Log out user and clean up session
   */
  const logout = () => {
    sessionStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const value = {
    token,
    user,
    isAuthenticated: !!token,
    loading,
    login,
    updateUsername,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
