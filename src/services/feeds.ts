import { Blog, FeedApiResponse, FeedApiError, FeedLikeResponse, CreateFeedRequest, CreateFeedResponse, DeleteBlogResponse } from '../features/Blogs/BlogTypes';

const API_BASE_URL = '/api/proxy';

export interface GetFeedsParams {
  page?: number;
  size?: number;
}

export interface GetUserBlogsParams {
  userId: number;
  page?: number;
  size?: number;
}

export interface GetFeedsResponse {
  feeds: Blog[];
}

// Helper function to handle 401 logout
const handleAuthError = () => {
  window.location.href = '/login';
};

export async function getFeeds(params: GetFeedsParams = {}): Promise<GetFeedsResponse> {
  try {
    const { page = 0, size = 10 } = params;
    // Add cache-busting parameter to prevent browser caching
    const timestamp = Date.now();
    const response = await fetch(`${API_BASE_URL}/blogs/feeds?page=${page}&size=${size}&_t=${timestamp}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 404) {
        throw new Error('Feeds not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: FeedApiResponse = await response.json();
    
    if (data.statusCode === '200') {
      return {
        feeds: data.data.feeds
      };
    } else {
      throw new Error(data.message || 'Failed to fetch feeds');
    }
  } catch (error) {
    console.error('Get feeds error:', error);
    throw error;
  }
}

export async function getUserBlogs(params: GetUserBlogsParams): Promise<GetFeedsResponse> {
  try {
    const { userId, page = 0, size = 10 } = params;
    // Add cache-busting parameter to prevent browser caching
    const timestamp = Date.now();
    const response = await fetch(`${API_BASE_URL}/blogs/feeds?userId=${userId}&page=${page}&size=${size}&_t=${timestamp}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 404) {
        throw new Error('User blogs not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: FeedApiResponse = await response.json();
    
    if (data.statusCode === '200') {
      return {
        feeds: data.data.feeds
      };
    } else {
      throw new Error(data.message || 'Failed to fetch user blogs');
    }
  } catch (error) {
    console.error('Get user blogs error:', error);
    throw error;
  }
}

export async function toggleFeedLike(blogId: number): Promise<FeedLikeResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/blogs/${blogId}/like`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid blog ID.');
      }
      if (response.status === 404) {
        throw new Error('Blog not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: FeedLikeResponse = await response.json();
    
    if (data.statusCode === '200') {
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
    const response = await fetch(`${API_BASE_URL}/blogs/create`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid request data.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: CreateFeedResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to create feed');
    }
  } catch (error) {
    console.error('Create feed error:', error);
    throw error;
  }
}

// Delete blog
export async function deleteBlog(blogId: number): Promise<DeleteBlogResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/blogs/${blogId}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 404) {
        throw new Error('Blog not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: DeleteBlogResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to delete blog');
    }
  } catch (error) {
    console.error('Delete blog error:', error);
    throw error;
  }
}
