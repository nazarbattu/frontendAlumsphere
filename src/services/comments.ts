import { ApiComment, CommentApiResponse, PostCommentRequest, PostCommentResponse, CommentLikeResponse, DeleteCommentResponse } from '../features/Blogs/BlogTypes';

const API_BASE_URL = '/api/proxy';

export interface GetCommentsParams {
  blogId: number;
  page?: number;
  size?: number;
}

export interface GetCommentsResponse {
  comments: ApiComment[];
}

// Helper function to handle 401 logout
const handleAuthError = () => {
  window.location.href = '/login';
};

export async function getComments(params: GetCommentsParams): Promise<GetCommentsResponse> {
  try {
    const { blogId, page = 0, size = 10 } = params;
    // Add cache-busting parameter to prevent browser caching
    const timestamp = Date.now();
    const response = await fetch(`${API_BASE_URL}/blogs/${blogId}/comments?page=${page}&size=${size}&_t=${timestamp}`, {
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
        throw new Error('Comments not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: CommentApiResponse = await response.json();
    
    if (data.statusCode === '200') {
      return {
        comments: data.data.comments
      };
    } else {
      throw new Error(data.message || 'Failed to fetch comments');
    }
  } catch (error) {
    console.error('Get comments error:', error);
    throw error;
  }
}

export async function postComment(blogId: number, params: PostCommentRequest): Promise<PostCommentResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/blogs/${blogId}/comments`, {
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
        throw new Error('Invalid comment data.');
      }
      if (response.status === 404) {
        throw new Error('Blog not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PostCommentResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to post comment');
    }
  } catch (error) {
    console.error('Post comment error:', error);
    throw error;
  }
}

// Like/Unlike comment
export async function toggleCommentLike(commentId: number): Promise<CommentLikeResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/blogs/comments/${commentId}/like`, {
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
      if (response.status === 404) {
        throw new Error('Comment not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: CommentLikeResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to update comment like status');
    }
  } catch (error) {
    console.error('Toggle comment like error:', error);
    throw error;
  }
}

// Delete comment
export async function deleteComment(commentId: number): Promise<DeleteCommentResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/blogs/comments/${commentId}`, {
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
        throw new Error('Comment not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: DeleteCommentResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to delete comment');
    }
  } catch (error) {
    console.error('Delete comment error:', error);
    throw error;
  }
}
