import axios from 'axios';

// Resolve base URL from environment or fallback to Spring Boot default port 8080
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const axiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 90000,
});

// Request interceptor: Attach JWT token from sessionStorage to protected requests
axiosInstance.interceptors.request.use(
  (config) => {
    const isAuthEndpoint =
      config.url?.includes('/api/auth/login') ||
      config.url?.includes('/api/auth/register');

    if (!isAuthEndpoint) {
      const token = sessionStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Global error handler & session expiration
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (!error.response) {
      // Network error, CORS block (e.g. proxy 429/502/503 during cold start), or server not running
      const networkError = new Error(
        `Unable to reach the backend server (${baseURL}). If the server is waking up from sleep, please wait 30–60 seconds and try again.`
      );
      networkError.isNetworkError = true;
      return Promise.reject(networkError);
    }

    const { status, data } = error.response;
    const isAuthLogin = error.config?.url?.includes('/api/auth/login');

    // Handle 401 Unauthorized (Expired or invalid token)
    if (status === 401 && !isAuthLogin) {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      // Dispatch event for reactive auth update across the app
      window.dispatchEvent(new CustomEvent('auth:session-expired'));
    }

    // Extract human-readable error messages from Spring Boot responses
    let message = 'An unexpected error occurred. Please try again.';
    let fieldErrors = null;

    if (typeof data === 'string' && data.trim() && !data.trim().startsWith('<')) {
      message = data;
    } else if (data && typeof data === 'object' && data.message) {
      message = data.message;
    } else if (status === 400) {
      if (data && typeof data === 'object') {
        // Validation errors map: { amount: "must be positive", description: "is required" }
        fieldErrors = data;
        const messages = Object.values(data).filter((v) => typeof v === 'string');
        if (messages.length > 0) {
          message = messages.join('. ');
        } else {
          message = 'Validation failed. Please verify the entered data.';
        }
      } else {
        message = 'Invalid request. Please verify the entered data.';
      }
    } else if (status === 401) {
      message = isAuthLogin
        ? 'Invalid username or password. Please verify your credentials.'
        : 'Your session has expired. Please sign in again.';
    } else if (status === 403) {
      message = 'Access forbidden. You do not have permission for this resource.';
    } else if (status === 404) {
      message = 'The requested resource was not found.';
    } else if (status === 409) {
      message = 'A conflict occurred. This record may already exist.';
    } else if (status === 429) {
      message = 'Too many requests. The server may be waking up—please wait a moment and try again.';
    } else if (status === 502 || status === 503 || status === 504) {
      message = 'The server is temporarily unavailable or waking up. Please try again in a few seconds.';
    } else if (status >= 500) {
      message = 'A server error occurred. Please try again later.';
    }

    error.normalizedMessage = message;
    error.fieldErrors = fieldErrors;
    return Promise.reject(error);
  }
);

export default axiosInstance;
