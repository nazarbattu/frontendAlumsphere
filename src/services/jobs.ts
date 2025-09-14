// Jobs API service

const API_BASE_URL = '/api/proxy';

// API Response Types
export interface ApiResponse<T = any> {
  statusCode: string;
  message: string;
  timestamp: string;
  data?: T;
}

// New API Response Types for updated endpoints
export interface Job {
  jobId: number;
  companyLogoUrl: string;
  companyName: string;
  createdAt: string;
  position: string;
  location: string;
  postedById: number;
  postedByName: string;
  mode: string; // 'REMOTE', 'HYBRID', 'ONSITE'
  minExp: number;
  maxExp: number;
  status: string; // 'ACTIVE', 'CLOSED'
}

export interface GetJobsResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    jobs: Job[];
  };
}

export interface GetFilterOptionsResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    options: string[];
  };
}

// Legacy types for backward compatibility (to be removed)
export interface JobCompany {
  company: string;
  logo: string;
}

export interface JobExperience {
  min: number;
  max: number;
}

export interface JobPost {
  _id: string;
  company: JobCompany;
  position: string;
  experience: JobExperience;
  mode: string;
  description: string;
  status: string;
  reference: any[];
  createdBy: string;
  jobLink: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface JobPostsData {
  jobPosts: JobPost[];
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

export interface GetJobPostsResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: JobPostsData;
  pagination: Pagination;
}

export interface GetJobPostResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    jobPost: JobPost;
  };
}

export interface CreateJobPostResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    jobId: number;
    company: string;
    companyLogo: string;
    position: string;
    experienceMin: number;
    experienceMax: number;
    jobLink: string;
    description: string;
    mode: string;
    city: string;
    state: string;
    country: string;
    files: string;
    status: string;
    postedById: number;
    postedByName: string;
  };
}

export interface UpdateJobPostResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    jobPost: JobPost | null;
  };
}

// Helper function to handle 401 logout
const handleAuthError = () => {
  window.location.href = '/login';
};

// New API Functions for updated endpoints

// Get active jobs with search and filters
export async function getActiveJobs(params: {
  page?: number;
  size?: number;
  searchKey?: string;
  position?: string;
  companyName?: string;
  experience?: number;
} = {}): Promise<GetJobsResponse> {
  try {
    const { page = 0, size = 10, searchKey, position, companyName, experience } = params;
    
    // Build query parameters
    const queryParams = new URLSearchParams();
    queryParams.append('page', page.toString());
    queryParams.append('size', size.toString());
    if (searchKey) queryParams.append('searchKey', searchKey);
    if (position) queryParams.append('position', position);
    if (companyName) queryParams.append('companyName', companyName);
    if (experience !== undefined) queryParams.append('experience', experience.toString());

    const response = await fetch(`${API_BASE_URL}/jobs/active?${queryParams.toString()}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GetJobsResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch jobs');
    }
  } catch (error) {
    console.error('Get active jobs error:', error);
    throw error;
  }
}

// Get company names for filter
export async function getCompanyNames(): Promise<GetFilterOptionsResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs/college/company-names`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GetFilterOptionsResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch company names');
    }
  } catch (error) {
    console.error('Get company names error:', error);
    throw error;
  }
}

// Get positions for filter
export async function getPositions(): Promise<GetFilterOptionsResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs/college/positions`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: GetFilterOptionsResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch positions');
    }
  } catch (error) {
    console.error('Get positions error:', error);
    throw error;
  }
}

// Legacy function for backward compatibility (to be removed)
export async function getJobPosts(page: number = 1, limit: number = 15): Promise<GetJobPostsResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/job-board/post?page=${page}&limit=${limit}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data: GetJobPostsResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch job posts');
    }
  } catch (error) {
    console.error('Get job posts error:', error);
    throw error;
  }
}

// Get single job post by ID
export async function getJobPostById(jobId: string): Promise<GetJobPostResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/job-board/post/${jobId}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data: GetJobPostResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch job post');
    }
  } catch (error) {
    console.error('Get job post by ID error:', error);
    throw error;
  }
}

// Create new job post
export async function createJobPost(jobData: {
  company: string;
  position: string;
  mode: string;
  companyLogo?: string;
  experienceMin?: number;
  experienceMax?: number;
  jobLink?: string;
  city?: string;
  state?: string;
  country?: string;
  description?: string;
  files?: string;
}): Promise<CreateJobPostResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs/create`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
      },
      body: JSON.stringify(jobData),
    });

    const data: CreateJobPostResponse = await response.json();
    
    if (response.status === 401) {
      handleAuthError();
      throw new Error('Unauthorized');
    }
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to create job post');
    }
  } catch (error) {
    console.error('Create job post error:', error);
    throw error;
  }
}

// Update existing job post
export async function updateJobPost(jobId: string, formData: FormData): Promise<UpdateJobPostResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/job-board/post/${jobId}`, {
      method: 'PUT',
      credentials: 'include',
      body: formData,
    });

    const data: UpdateJobPostResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to update job post');
    }
  } catch (error) {
    console.error('Update job post error:', error);
    throw error;
  }
}

// Get user's own job postings
export async function getMyJobs(params: {
  page?: number;
  size?: number;
  searchKey?: string;
  position?: string;
  companyName?: string;
  experience?: number;
} = {}): Promise<ApiResponse<{ jobs: Job[] }>> {
  try {
    const queryParams = new URLSearchParams();
    if (params.page !== undefined) queryParams.set('page', params.page.toString());
    if (params.size !== undefined) queryParams.set('size', params.size.toString());
    if (params.searchKey) queryParams.set('searchKey', params.searchKey);
    if (params.position) queryParams.set('position', params.position);
    if (params.companyName) queryParams.set('companyName', params.companyName);
    if (params.experience !== undefined) queryParams.set('experience', params.experience.toString());

    const response = await fetch(`${API_BASE_URL}/jobs/my-jobs?${queryParams.toString()}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
      },
    });

    const data: ApiResponse<{ jobs: Job[] }> = await response.json();
    
    if (response.status === 401) {
      handleAuthError();
      throw new Error('Unauthorized');
    }
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch my jobs');
    }
  } catch (error) {
    console.error('Get my jobs error:', error);
    throw error;
  }
}

// Job detail interface for the detailed job response
export interface JobDetail {
  jobId: number;
  company: string;
  companyLogo: string;
  position: string;
  experienceMin: number;
  experienceMax: number;
  jobLink: string;
  description: string;
  mode: string;
  city: string;
  state: string;
  country: string;
  files: string;
  status?: string; // Only included if user is job owner
  postedById: number;
  postedByName: string;
}

// Get job details by ID
export async function getJobById(jobId: string): Promise<ApiResponse<JobDetail>> {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data: ApiResponse<JobDetail> = await response.json();
    
    if (response.status === 401) {
      handleAuthError();
      throw new Error('Unauthorized');
    }
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to fetch job details');
    }
  } catch (error) {
    console.error('Get job details error:', error);
    throw error;
  }
}

// Close job (set status to inactive)
export async function closeJob(jobId: string): Promise<ApiResponse<JobDetail>> {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/status`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ active: false }),
    });

    const data: ApiResponse<JobDetail> = await response.json();
    
    if (response.status === 401) {
      handleAuthError();
      throw new Error('Unauthorized');
    }
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to close job');
    }
  } catch (error) {
    console.error('Close job error:', error);
    throw error;
  }
}

// Delete job
export async function deleteJob(jobId: string): Promise<ApiResponse<null>> {
  try {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data: ApiResponse<null> = await response.json();
    
    if (response.status === 401) {
      handleAuthError();
      throw new Error('Unauthorized');
    }
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to delete job');
    }
  } catch (error) {
    console.error('Delete job error:', error);
    throw error;
  }
}
