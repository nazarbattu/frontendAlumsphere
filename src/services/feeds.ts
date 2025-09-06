import { Blog, FeedApiResponse, FeedApiError, FeedLikeRequest, FeedLikeResponse, CreateFeedRequest, CreateFeedResponse } from '../features/Blogs/BlogTypes';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface GetFeedsParams {
  page: number;
  limit: number;
}

export interface GetFeedsResponse {
  feeds: Blog[];
  pagination: {
    total: number;
    pages: number;
    prev: number | null;
    next: number | null;
    paginationInfo: {
      limit: number;
      offset: number;
    };
  };
}

export async function getFeeds(params: GetFeedsParams): Promise<GetFeedsResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const { page, limit } = params;
    const response = await fetch(`${API_BASE_URL}/feed/all?page=${page}&limit=${limit}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 404) {
        throw new Error('Feeds not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: FeedApiResponse = await response.json();
    
    if (data.statusCode === '10000') {
      // Log the response structure for debugging
      console.log('Feeds API response:', data);
      
      // Validate that required fields exist
      if (!data.data?.feeds) {
        throw new Error('Invalid API response: feeds data is missing');
      }
      
      if (!data.pagination) {
        console.warn('Pagination data is missing from API response, using fallback');
        // Return a fallback pagination structure
        return {
          feeds: data.data.feeds,
          pagination: {
            total: data.data.feeds.length,
            pages: 1,
            prev: null,
            next: null,
            paginationInfo: {
              limit: limit,
              offset: (page - 1) * limit
            }
          }
        };
      }
      
      return {
        feeds: data.data.feeds,
        pagination: data.pagination
      };
    } else {
      throw new Error(data.message || 'Failed to fetch feeds');
    }
  } catch (error) {
    console.error('Get feeds error:', error);
    throw error;
  }
}

export async function toggleFeedLike(params: FeedLikeRequest): Promise<FeedLikeResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const { feedId } = params;
    const response = await fetch(`${API_BASE_URL}/feed/like`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        feedId
      }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid feed ID.');
      }
      if (response.status === 404) {
        throw new Error('Feed not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: FeedLikeResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to update like status');
    }
  } catch (error) {
    console.error('Toggle feed like error:', error);
    throw error;
  }
}

// Create new feed
export async function createFeed(params: CreateFeedRequest): Promise<CreateFeedResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/feed`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid request data.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: CreateFeedResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to create feed');
    }
  } catch (error) {
    console.error('Create feed error:', error);
    throw error;
  }
}
