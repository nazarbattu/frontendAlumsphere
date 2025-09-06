// Centralized API Configuration
// This file manages all API URLs for easy deployment changes

export const API_CONFIG = {
  // Backend API URL - can be overridden by environment variables
  BACKEND_URL: process.env.BACKEND_API_URL || 'http://localhost:8080',
  
  // Frontend API routes (Next.js API routes)
  FRONTEND_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  
  // API endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN_OTP: '/auth/login-otp',
      LOGIN_STUDENT: '/auth/login/student',
    },
    USER: {
      ME: '/user/me',
      ONBOARDING: '/user/onboarding',
    },
  },
} as const;

// Helper function to get full backend API URL
export function getBackendUrl(endpoint: string): string {
  return `${API_CONFIG.BACKEND_URL}${endpoint}`;
}

// Helper function to get full frontend API URL
export function getFrontendApiUrl(endpoint: string): string {
  return `${API_CONFIG.FRONTEND_API_URL}/api${endpoint}`;
}
