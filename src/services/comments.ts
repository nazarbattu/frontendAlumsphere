import { ApiComment, CommentApiResponse, PostCommentRequest, PostCommentResponse } from '../features/Blogs/BlogTypes';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface GetCommentsParams {
  feedId: string;
  page: number;
  limit: number;
}

export interface GetCommentsResponse {
  comments: ApiComment[];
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

export async function getComments(params: GetCommentsParams): Promise<GetCommentsResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const { feedId, page, limit } = params;
    const response = await fetch(`${API_BASE_URL}/feed/${feedId}/comments?page=${page}&limit=${limit}`, {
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
        throw new Error('Comments not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: CommentApiResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return {
        comments: data.data.comments,
        pagination: data.pagination
      };
    } else {
      throw new Error(data.message || 'Failed to fetch comments');
    }
  } catch (error) {
    console.error('Get comments error:', error);
    throw error;
  }
}

export async function postComment(params: PostCommentRequest): Promise<PostCommentResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const { feedId, body } = params;
    const response = await fetch(`${API_BASE_URL}/feed/comment`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        feedId,
        body
      }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid comment data.');
      }
      if (response.status === 404) {
        throw new Error('Feed not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PostCommentResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to post comment');
    }
  } catch (error) {
    console.error('Post comment error:', error);
    throw error;
  }
}
