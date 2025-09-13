// Jobs API service

const API_BASE_URL = '/api/proxy';

// API Response Types
export interface ApiResponse<T = any> {
  statusCode: string;
  message: string;
  timestamp: string;
  data?: T;
}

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
    jobPost: JobPost;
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

// Get job posts with pagination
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
export async function createJobPost(formData: FormData): Promise<CreateJobPostResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/job-board/post`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    const data: CreateJobPostResponse = await response.json();
    
    if (data.statusCode === '10000') {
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
