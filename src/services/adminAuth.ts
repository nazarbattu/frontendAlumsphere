import { API_CONFIG } from '../config/api';

// Types for admin authentication
export interface AdminLoginOtpRequest {
  email: string;
}

export interface AdminLoginOtpResponse {
  statusCode: string;
  message: string;
  timestamp?: string;
}

export interface AdminLoginRequest {
  email: string;
  otp: number;
}

export interface AdminLoginSuccessResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    user: {
      _id: string;
      email: string;
      role: string;
      name?: string;
    };
    tokens: {
      accessToken: string;
      refreshToken: string;
    };
  };
}

export interface AdminLoginErrorResponse {
  statusCode: string;
  message: string;
  timestamp?: string;
}

export type AdminLoginResponse = AdminLoginSuccessResponse | AdminLoginErrorResponse;

// Admin login OTP request
export const requestAdminLoginOtp = async (
  request: AdminLoginOtpRequest
): Promise<AdminLoginOtpResponse> => {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.LOGIN_OTP}`, {
      method: 'POST',
      headers: API_CONFIG.DEFAULT_HEADERS,
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) {
        try {
          const errorData = await response.json();
          return errorData as AdminLoginOtpResponse;
        } catch {
          return {
            statusCode: '10001',
            message: 'Invalid request',
          };
        }
      } else {
        return {
          statusCode: '10001',
          message: 'Server error occurred',
        };
      }
    }

    const data = await response.json();
    return data as AdminLoginOtpResponse;
  } catch (error) {
    console.error('Admin login OTP API error:', error);
    return {
      statusCode: '10001',
      message: 'Network error occurred',
    };
  }
};

// Admin login with OTP verification
export const adminLogin = async (
  request: AdminLoginRequest
): Promise<AdminLoginResponse> => {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.LOGIN}/app`, {
      method: 'POST',
      headers: API_CONFIG.DEFAULT_HEADERS,
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) {
        try {
          const errorData = await response.json();
          return errorData as AdminLoginErrorResponse;
        } catch {
          return {
            statusCode: '10001',
            message: 'Invalid OTP',
          };
        }
      } else {
        return {
          statusCode: '10001',
          message: 'Server error occurred',
        };
      }
    }

    const data = await response.json();
    return data as AdminLoginResponse;
  } catch (error) {
    console.error('Admin login API error:', error);
    return {
      statusCode: '10001',
      message: 'Network error occurred',
    };
  }
};

// Admin logout
export const adminLogout = async (): Promise<void> => {
  try {
    const adminAuthToken = localStorage.getItem('adminAuthToken');
    
    if (adminAuthToken) {
      await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.LOGOUT}`, {
        method: 'POST',
        headers: {
          ...API_CONFIG.DEFAULT_HEADERS,
          'Authorization': `Bearer ${adminAuthToken}`,
        },
      });
    }
  } catch (error) {
    console.error('Admin logout error:', error);
  } finally {
    // Clear admin auth data regardless of API call success
    localStorage.removeItem('adminAuthToken');
    localStorage.removeItem('adminRefreshToken');
    localStorage.removeItem('alumAdminAuth');
    localStorage.removeItem('adminUserData');
  }
};

// Check if admin is authenticated
export const isAdminAuthenticated = (): boolean => {
  // Check if we're running on the client side
  if (typeof window === 'undefined') {
    return false; // Return false during SSR/SSG
  }
  
  const adminAuthToken = localStorage.getItem('adminAuthToken');
  const alumAdminAuth = localStorage.getItem('alumAdminAuth');
  return !!(adminAuthToken && alumAdminAuth === 'true');
};

// Get admin auth token
export const getAdminAuthToken = (): string | null => {
  // Check if we're running on the client side
  if (typeof window === 'undefined') {
    return null; // Return null during SSR/SSG
  }
  
  return localStorage.getItem('adminAuthToken');
};
