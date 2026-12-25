import axiosInstance from './axiosInstance';

/**
 * Authentication & User Profile API Service
 */
export const authApi = {
  /**
   * Log in user with email (or username) and password.
   * Calls POST /api/auth/login
   */
  async login(credentials) {
    const response = await axiosInstance.post('/api/auth/login', credentials);
    return response.data;
  },

  /**
   * Register a new user with username, email, and password.
   * Calls POST /api/auth/register
   */
  async register(userData) {
    const response = await axiosInstance.post('/api/auth/register', userData);
    return response.data;
  },

  /**
   * Fetch authenticated user's safe profile.
   * Calls GET /api/users/profile
   */
  async getProfile() {
    const response = await axiosInstance.get('/api/users/profile');
    return response.data;
  },

  /**
   * Update the authenticated user's username and/or email.
   * Calls PUT /api/users/profile
   */
  async updateProfile(profileData) {
    const response = await axiosInstance.put('/api/users/profile', profileData);
    return response.data;
  },

  /**
   * Update the authenticated user's username.
   * Calls PUT /api/users/profile/username
   */
  async updateUsername(username) {
    const response = await axiosInstance.put('/api/users/profile/username', { username });
    return response.data;
  },

  /**
   * Change the authenticated user's password (invalidates existing JWT sessions).
   * Calls PUT /api/users/profile/password
   */
  async changePassword(passwordData) {
    const response = await axiosInstance.put('/api/users/profile/password', passwordData);
    return response.data;
  },
};
