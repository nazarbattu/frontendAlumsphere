import { ApiReply, ReplyApiResponse, PostReplyRequest, PostReplyResponse } from '../features/Blogs/BlogTypes';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface GetRepliesParams {
  commentId: string;
  page: number;
  limit: number;
}

export interface GetRepliesResponse {
  replies: ApiReply[];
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

export async function getReplies(params: GetRepliesParams): Promise<GetRepliesResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const { commentId, page, limit } = params;
    const response = await fetch(`${API_BASE_URL}/feed/comment/${commentId}/replies?page=${page}&limit=${limit}`, {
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
        throw new Error('Replies not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: ReplyApiResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return {
        replies: data.data.replies,
        pagination: data.pagination
      };
    } else {
      throw new Error(data.message || 'Failed to fetch replies');
    }
  } catch (error) {
    console.error('Get replies error:', error);
    throw error;
  }
}

export async function postReply(params: PostReplyRequest): Promise<PostReplyResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const { commentId, body } = params;
    const response = await fetch(`${API_BASE_URL}/feed/reply`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        commentId,
        body
      }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid reply data.');
      }
      if (response.status === 404) {
        throw new Error('Comment not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PostReplyResponse = await response.json();
    
    if (data.statusCode === '10000') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to post reply');
    }
  } catch (error) {
    console.error('Post reply error:', error);
    throw error;
  }
}
