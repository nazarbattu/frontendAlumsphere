import { API_CONFIG } from '../config/api';
import { getAdminAuthToken } from './adminAuth';

// Types for college API responses
export interface CollegeCreateRequest {
  name: string;
  domain: string;
}

export interface CollegeCreateSuccessResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    college: {
      name: string;
      domain: string;
      admins: any[];
      isActive: boolean;
      _id: string;
      courses: any[];
      createdAt: string;
      updatedAt: string;
      __v: number;
    };
  };
}

export interface CollegeCreateErrorResponse {
  statusCode: string;
  message: string;
  timestamp: string;
}

export type CollegeCreateResponse = CollegeCreateSuccessResponse | CollegeCreateErrorResponse;

// Types for bulk upload API responses
export interface BulkUploadSuccessResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    summary: {
      total: number;
      successful: number;
      failed: number;
    };
    errors: Array<{
      row: number;
      email: string;
      error: string;
    }>;
    success: any[];
  };
}

export interface BulkUploadErrorResponse {
  statusCode: string;
  message: string;
  timestamp: string;
}

export type BulkUploadResponse = BulkUploadSuccessResponse | BulkUploadErrorResponse;

export const createCollege = async (
  request: CollegeCreateRequest
): Promise<CollegeCreateResponse> => {
  try {
    // Get admin auth token from localStorage
    const adminAuthToken = getAdminAuthToken();
    
    const headers: Record<string, string> = {
      ...API_CONFIG.DEFAULT_HEADERS,
    };
    
    // Add Authorization header if admin token exists
    if (adminAuthToken) {
      headers['Authorization'] = `Bearer ${adminAuthToken}`;
    }

    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.COLLEGE.CREATE}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      // Handle HTTP error responses
      if (response.status >= 400 && response.status < 500) {
        // Client error - try to parse error response
        try {
          const errorData = await response.json();
          return errorData as CollegeCreateErrorResponse;
        } catch {
          return {
            statusCode: '10001',
            message: 'Invalid request',
            timestamp: new Date().toLocaleString('en-GB', {
              day: '2-digit',
              month: '2-digit', 
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            }).replace(/\//g, '-')
          };
        }
      } else {
        // Server error
        return {
          statusCode: '10001',
          message: 'Server error occurred',
          timestamp: new Date().toLocaleString('en-GB', {
            day: '2-digit',
            month: '2-digit', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }).replace(/\//g, '-')
        };
      }
    }

    const data = await response.json();
    return data as CollegeCreateResponse;
  } catch (error) {
    // Network or other errors
    console.error('College creation API error:', error);
    return {
      statusCode: '10001',
      message: 'Network error occurred',
      timestamp: new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).replace(/\//g, '-')
    };
  }
};

export const bulkUploadUsers = async (
  collegeId: string,
  csvFile: File
): Promise<BulkUploadResponse> => {
  try {
    // Get admin auth token from localStorage
    const adminAuthToken = getAdminAuthToken();
    
    // Validate file type and extension
    const fileExtension = csvFile.name.toLowerCase().split('.').pop();
    if (fileExtension !== 'csv') {
      return {
        statusCode: '10001',
        message: 'Invalid file format. Please upload a CSV file.',
        timestamp: new Date().toLocaleString('en-GB', {
          day: '2-digit',
          month: '2-digit', 
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }).replace(/\//g, '-')
      };
    }
    
    // Create a new File object with correct MIME type
    const csvFileWithCorrectType = new File([csvFile], csvFile.name, {
      type: 'text/csv',
      lastModified: csvFile.lastModified
    });
    
    // Create FormData for file upload
    const formData = new FormData();
    formData.append('files', csvFileWithCorrectType);
    
    const headers: Record<string, string> = {};
    
    // Add Authorization header if admin token exists
    if (adminAuthToken) {
      headers['Authorization'] = `Bearer ${adminAuthToken}`;
    }

    // Replace :collegeId placeholder with actual collegeId
    const endpoint = API_CONFIG.ENDPOINTS.COLLEGE.BULK_UPLOAD.replace(':collegeId', collegeId);
    const fullUrl = `${API_CONFIG.BASE_URL}${endpoint}`;

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      // Handle HTTP error responses
      if (response.status >= 400 && response.status < 500) {
        // Client error - try to parse error response
        try {
          const errorData = await response.json();
          return errorData as BulkUploadErrorResponse;
        } catch (parseError) {
          return {
            statusCode: '10001',
            message: 'Invalid request',
            timestamp: new Date().toLocaleString('en-GB', {
              day: '2-digit',
              month: '2-digit', 
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            }).replace(/\//g, '-')
          };
        }
      } else {
        // Server error
        return {
          statusCode: '10001',
          message: 'Server error occurred',
          timestamp: new Date().toLocaleString('en-GB', {
            day: '2-digit',
            month: '2-digit', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }).replace(/\//g, '-')
        };
      }
    }

    const data = await response.json();
    return data as BulkUploadResponse;
  } catch (error) {
    // Network or other errors
    console.error('Bulk upload API error:', error);
    return {
      statusCode: '10001',
      message: 'Network error occurred',
      timestamp: new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).replace(/\//g, '-')
    };
  }
}; 