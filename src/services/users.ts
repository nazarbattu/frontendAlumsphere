// Users API service

const API_BASE_URL = '/api/proxy';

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

// College User Types
export interface CollegeUser {
  userId: number;
  firstName: string;
  middleName?: string;
  lastName: string;
  batch: string;
  fieldOfStudy: string;
  endYear: string;
  currentLocation?: string;
  emailId: string;
  linkedInId?: string;
  photoUrl?: string;
}

export interface CollegeUsersResponse {
  users: CollegeUser[];
  currentPage: number;
  totalPages: number;
  totalElements: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface GetCollegeUsersResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: CollegeUsersResponse;
}

export interface GetBatchesResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    options: string[];
  };
}

// Get users with pagination
export async function getUsers(page: number = 1, limit: number = 10): Promise<GetUsersResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/user/?page=${page}&limit=${limit}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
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
    const response = await fetch(`${API_BASE_URL}/user/${userId}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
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

// Get college batches
export async function getBatches(): Promise<GetBatchesResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/college/batches`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Authentication failed. Please login again.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GetBatchesResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch batches');
    }
  } catch (error) {
    console.error('Get batches error:', error);
    throw error;
  }
}

// Get college users with pagination and filters
export async function getCollegeUsers(
  page: number = 0,
  size: number = 10,
  searchText: string = '',
  batch: string = '',
  fieldOfStudy: string = '',
  role: string = ''
): Promise<GetCollegeUsersResponse> {
  try {
    // Build query parameters
    const queryParams = new URLSearchParams();
    queryParams.append('page', page.toString());
    queryParams.append('size', size.toString());
    if (searchText) queryParams.append('searchText', searchText);
    if (batch) queryParams.append('batch', batch);
    if (fieldOfStudy) queryParams.append('fieldOfStudy', fieldOfStudy);
    if (role) queryParams.append('role', role);

    const response = await fetch(`${API_BASE_URL}/users/college?${queryParams.toString()}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Authentication failed. Please login again.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GetCollegeUsersResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch college users');
    }
  } catch (error) {
    console.error('Get college users error:', error);
    throw error;
  }
}

// Get field of study options
export async function getFieldOfStudyOptions(): Promise<GetBatchesResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/college/field-of-study`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Authentication failed. Please login again.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GetBatchesResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch field of study options');
    }
  } catch (error) {
    console.error('Get field of study options error:', error);
    throw error;
  }
}

// Get college user by ID
export async function getCollegeUserById(userId: string): Promise<GetCollegeUsersResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/college/${userId}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Authentication failed. Please login again.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GetCollegeUsersResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch college user');
    }
  } catch (error) {
    console.error('Get college user by ID error:', error);
    throw error;
  }
}
