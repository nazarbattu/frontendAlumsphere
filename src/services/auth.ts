// Authentication API service
const API_BASE_URL = '/api'; // Use Next.js API routes as proxies

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  code: number;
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
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: {
    id: number;
    userEmail: string;
    userRole: string;
    college: string;
    onboardingCompleted: boolean;
    lastLoginAt: string;
    firstName: string;
    middleName: string | null;
    lastName: string;
    phoneCountryCode: string | null;
    phoneDigits: string | null;
    levelOfEducation: string | null;
    course: string | null;
    fieldOfStudy: string | null;
    specialization: string | null;
    startYear: number | null;
    endYear: number | null;
    userPhotoUrl: string | null;
  };
  message: string;
  success: boolean;
  code: number;
  data: null;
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
    const response = await fetch(`${API_BASE_URL}/proxy/auth/login-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data: ApiResponse<LoginOtpResponse> = await response.json();
    
    if (data.success) {
      return data;
    } else {
      throw new Error(data.message || 'Failed to send OTP');
    }
  } catch (error) {
    console.error('Send OTP error:', error);
    throw error;
  }
}

export async function verifyLoginOtp(email: string, otp: number): Promise<LoginResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/proxy/auth/login/student`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp }),
    });

    const data: LoginResponse = await response.json();
    
    if (data.success) {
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
    // Convert the old onboarding data structure to new API structure
    const newOnboardingData: any = {
      professionalExperience: onboardingData.professional ? {
        company: onboardingData.professional.company,
        position: onboardingData.professional.position,
        department: onboardingData.professional.department || '',
        industry: onboardingData.professional.industry || '',
        startDate: onboardingData.professional.startDate.toISOString().split('T')[0]
      } : undefined,
      userLocation: onboardingData.location ? {
        city: onboardingData.location.city,
        state: onboardingData.location.state,
        country: onboardingData.location.country
      } : undefined
    };

    // Only include phone fields if mobile number is provided
    if (onboardingData.mobileNumber?.countryCode && onboardingData.mobileNumber?.digit) {
      newOnboardingData.phoneCountryCode = onboardingData.mobileNumber.countryCode;
      newOnboardingData.phoneDigits = onboardingData.mobileNumber.digit.toString();
    }

    const response = await fetch(`${API_BASE_URL}/user/onboarding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(newOnboardingData),
    });

    const data: ApiResponse = await response.json();
    
    if (data.success) {
      return data;
    } else {
      throw new Error(data.message || 'Onboarding failed');
    }
  } catch (error) {
    console.error('Onboarding error:', error);
    throw error;
  }
}

// Token management - now handled via HTTP-only cookies
// These functions are kept for backward compatibility but should not be used
export function storeAuthToken(token: string): void {
  console.warn('storeAuthToken is deprecated. Tokens are now managed via HTTP-only cookies.');
}

export function getAuthToken(): string | null {
  console.warn('getAuthToken is deprecated. Tokens are now managed via HTTP-only cookies.');
  return null;
}

export function clearAuthToken(): void {
  console.warn('clearAuthToken is deprecated. Tokens are now managed via HTTP-only cookies.');
}

// Logout function using proxy route
export async function logout(): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch('/api/proxy/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
} 