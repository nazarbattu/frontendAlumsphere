// Users API service
import { getBackendUrl } from '../config/api';

const API_BASE_URL = getBackendUrl('/api');

// API Response Types
export interface ApiResponse<T = any> {
  statusCode: string;
  message: string;
  timestamp: string;
  data?: T;
}

export interface UserProfile {
  firstName: string;
  middleName?: string;
  lastName: string;
  collegeEducation?: {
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
  location?: {
    city: string;
    state: string;
    country: string;
  };
}

export interface User {
  _id: string;
  college: string;
  email: string;
  onboarding: boolean;
  roles: Array<{
    _id: string;
    code: string;
  }>;
  status: string;
  profile: UserProfile;
  preferences: {
    notifications: {
      email: boolean;
      push: boolean;
    };
    theme: string;
  };
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  lastLoginAt?: string;
}

export interface PaginationInfo {
  limit: number;
  offset: number;
}

export interface PaginationNext {
  page: number;
  limit: number;
}

export interface Pagination {
  total: number;
  pages: number;
  prev: PaginationNext | null;
  next: PaginationNext | null;
  paginationInfo: PaginationInfo;
}

export interface UsersResponse {
  users: User[];
}

export interface GetUsersResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: UsersResponse;
  pagination: Pagination;
}

export interface GetUserResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    user: User;
  };
}

// Get users with pagination
export async function getUsers(page: number = 1, limit: number = 10): Promise<GetUsersResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/user/?page=${page}&limit=${limit}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data: GetUsersResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch users');
    }
  } catch (error) {
    console.error('Get users error:', error);
    throw error;
  }
}

// Get user by ID
export async function getUserById(userId: string): Promise<GetUserResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/user/${userId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data: GetUserResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch user');
    }
  } catch (error) {
    console.error('Get user by ID error:', error);
    throw error;
  }
}
