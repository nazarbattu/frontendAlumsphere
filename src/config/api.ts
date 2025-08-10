// API Configuration
export const API_CONFIG = {
  // Backend API URL - update this to match your backend server URL
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  
  // API Endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN_OTP: '/auth/login-otp',
      LOGIN: '/auth/login',
      LOGOUT: '/auth/logout',
      REFRESH_TOKEN: '/auth/refresh-token',
    },
    USER: {
      PROFILE: '/user/profile',
      UPDATE: '/user/update',
      ONBOARDING: '/user/onboarding',
      USERS: '/user/',
      USER_DETAIL: '/user/:userId',
      ME: '/user/me',
    },
    COLLEGE: {
      CREATE: '/app/dashboard/college',
      BULK_UPLOAD: '/admin/college/:collegeId/bulk-upload/user',
    },
  },
  
  // Request timeout in milliseconds
  TIMEOUT: 10000,
  
  // Default headers
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
  },
};
