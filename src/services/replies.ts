import { ApiReply, ReplyApiResponse, PostReplyRequest, PostReplyResponse, DeleteReplyResponse } from '../features/Blogs/BlogTypes';
import { getBackendUrl } from '../config/api';

const API_BASE_URL = getBackendUrl('/api');

export interface GetRepliesParams {
  commentId: number;
  page?: number;
  size?: number;
}

export interface GetRepliesResponse {
  replies: ApiReply[];
}

// Helper function to handle 401 logout
const handleAuthError = () => {
  localStorage.removeItem('authToken');
  window.location.href = '/login';
};

export async function getReplies(params: GetRepliesParams): Promise<GetRepliesResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const { commentId, page = 0, size = 10 } = params;
    const response = await fetch(`${API_BASE_URL}/blogs/comments/${commentId}/replies?page=${page}&size=${size}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 404) {
        throw new Error('Replies not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: ReplyApiResponse = await response.json();
    
    if (data.statusCode === '200') {
      return {
        replies: data.data.replies
      };
    } else {
      throw new Error(data.message || 'Failed to fetch replies');
    }
  } catch (error) {
    console.error('Get replies error:', error);
    throw error;
  }
}

export async function postReply(commentId: number, params: PostReplyRequest): Promise<PostReplyResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/blogs/comments/${commentId}/replies`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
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
        throw new Error('Invalid reply data.');
      }
      if (response.status === 404) {
        throw new Error('Comment not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PostReplyResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to post reply');
    }
  } catch (error) {
    console.error('Post reply error:', error);
    throw error;
  }
}

// Delete reply
export async function deleteReply(replyId: number): Promise<DeleteReplyResponse> {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/blogs/replies/${replyId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 404) {
        throw new Error('Reply not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: DeleteReplyResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to delete reply');
    }
  } catch (error) {
    console.error('Delete reply error:', error);
    throw error;
  }
}
