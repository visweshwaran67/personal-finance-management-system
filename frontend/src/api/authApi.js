import axiosInstance from './axiosInstance';

/**
 * Authentication API Service
 */
export const authApi = {
  /**
   * Log in user with email (or username) and password.
   * Calls POST /api/auth/login
   *
   * @param {{ username: string, password: string }} credentials
   * @returns {Promise<{ token: string }>}
   */
  async login(credentials) {
    const response = await axiosInstance.post('/api/auth/login', credentials);
    return response.data;
  },

  /**
   * Register a new user with username, email, and password.
   * Calls POST /api/auth/register
   * Note: The role is automatically assigned by the backend.
   *
   * @param {{ username: string, email: string, password: string }} userData
   * @returns {Promise<{ id: number, username: string, email: string, role: string }>}
   */
  async register(userData) {
    const response = await axiosInstance.post('/api/auth/register', userData);
    return response.data;
  },

  /**
   * Fetch authenticated user's safe profile (id, username, email, role).
   * Calls GET /api/auth/me
   *
   * @returns {Promise<{ id: number, username: string, email: string|null, role: string }>}
   */
  async getProfile() {
    const response = await axiosInstance.get('/api/auth/me');
    return response.data;
  },
};
