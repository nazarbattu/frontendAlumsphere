// Authentication API service
const API_BASE_URL = '/api'; // Use Next.js API routes as proxies

// API Response Types
export interface ApiResponse<T = any> {
  statusCode: string;
  message: string;
  timestamp: string;
  data?: T;
}

export interface LoginOtpResponse {
  otp: number;
}

export interface User {
  _id: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email: string;
  profile: {
    firstName: string;
    middleName?: string;
    lastName: string;
    photoUrl?: string;
    collegeEducation: {
      institution: string;
      course: string;
      fieldOfStudy: string;
      startYear: number;
      endYear: number;
      batch: string;
    };
    contact: {
      phone: {
        countryCode: string;
        digit?: string;
      };
    };
    education: any[];
    professional: Array<{
      company: string;
      position: string;
      location: {
        city: string;
        state: string;
        country: string;
      };
      startDate: string;
      endDate: string | null;
      description: string;
    }>;
  };
  roles: Array<{
    _id: string;
    name: string;
    code: string;
    description: string;
  }>;
  collegeEducation: {
    institution: string;
    course: string;
    fieldOfStudy: string;
    startYear: number;
    endYear: number;
    batch: string;
  };
  onboarding: boolean;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: User;
  tokens: Tokens;
}

export interface OnboardingData {
  // Personal Information (Required) - Made optional as not sent to backend
  firstName?: string;
  middleName?: string;
  lastName?: string;
  
  // Professional Information (Optional - depends on working status)
  professional?: {
    company: string;
    position: string;
    startDate: Date;
    endDate?: Date | null;
    description?: string;
    department?: string;
    industry?: string;
    location: {
      city: string;
      state: string;
      country: string;
    };
  };
  
  // Mobile Number (Optional)
  mobileNumber?: {
    countryCode: string;
    digit: number;
  };
  
  // Location (Optional)
  location?: {
    city: string;
    state: string;
    country: string;
  };
}

// API Functions
export async function sendLoginOtp(email: string): Promise<ApiResponse<LoginOtpResponse>> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data: ApiResponse<LoginOtpResponse> = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to send OTP');
    }
  } catch (error) {
    console.error('Send OTP error:', error);
    throw error;
  }
}

export async function verifyLoginOtp(email: string, otp: number): Promise<ApiResponse<LoginResponse>> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login/student`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp }),
    });

    const data: ApiResponse<LoginResponse> = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Invalid OTP');
    }
  } catch (error) {
    console.error('Verify OTP error:', error);
    throw error;
  }
}

export async function submitOnboarding(onboardingData: OnboardingData, token: string): Promise<ApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/user/onboarding`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(onboardingData),
    });

    const data: ApiResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Onboarding failed');
    }
  } catch (error) {
    console.error('Onboarding error:', error);
    throw error;
  }
}

// Token management
export function storeAuthToken(token: string): void {
  // Store token in localStorage for client-side access
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', token);
  }
}

export function getAuthToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('authToken');
  }
  return null;
}

export function clearAuthToken(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken');
  }
} 