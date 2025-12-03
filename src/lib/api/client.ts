import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  timeout: 10000, // 10 seconds for offline detection
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add master ID from localStorage if available
    if (typeof window !== 'undefined') {
      const authData = localStorage.getItem('onsite-auth');
      if (authData) {
        try {
          const { state } = JSON.parse(authData);
          if (state?.currentMaster?.id) {
            config.headers['X-Master-Id'] = state.currentMaster.id;
          }
        } catch (error) {
          console.error('Failed to parse auth data:', error);
        }
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Network error - likely offline
    if (!error.response) {
      console.log('Network error - app is offline');
      // Notify about offline status (can be handled by useOnlineStatus hook)
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('network-error'));
      }
    }

    // Handle specific HTTP errors
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Unauthorized - redirect to technician selection
          if (typeof window !== 'undefined') {
            console.error('Unauthorized - clearing auth');
            localStorage.removeItem('onsite-auth');
            window.location.href = '/select-technician';
          }
          break;
        case 404:
          console.error('Resource not found:', error.config?.url);
          break;
        case 500:
          console.error('Server error:', error.message);
          break;
        default:
          console.error('API error:', error.message);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
