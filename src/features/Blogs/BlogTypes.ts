export interface User {
  id: string;
  name: string;
  avatar?: string;
  email: string;
}

export interface Blog {
  feedId: number;
  userId: number;
  userName: string;
  userPhotoUrl: string | null;
  dateTimePosted: string;
  content: string;
  media: string | null;
  heartCount: number;
  commentCount: number;
  isLiked: boolean;
  // Legacy fields for backward compatibility
  id?: string;
  title?: string;
  excerpt?: string;
  author?: User;
  images?: string[];
  tags?: string[];
  likes?: number;
  comments?: number;
  shares?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Comment {
  id: string;
  content: string;
  author: User;
  likes: number;
  isLiked: boolean;
  replies: Comment[];
  createdAt: Date;
  parentId?: string;
}

// New API comment structure
export interface ApiComment {
  userId: number;
  userName: string;
  userPhotoUrl: string | null;
  commentId: number;
  blogId: number;
  dateTimePosted: string;
  heartCount: number;
  commentBody: string;
  replyCount: number;
}

// New API reply structure
export interface ApiReply {
  userId: number;
  userName: string;
  userPhotoUrl: string | null;
  replyId: number;
  commentId: number;
  dateTimePosted: string;
  heartCount: number;
  replyBody: string;
}

export interface ReplyApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    replies: ApiReply[];
  };
}

export interface CommentApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    comments: ApiComment[];
  };
}

export interface CommentApiError {
  statusCode: string;
  message: string;
  timestamp: string;
}

export interface Event {
  id: string;
  title: string;
  type: 'Networking' | 'Panel' | 'Workshop' | 'Competition' | 'Program';
  date: Date;
  time: string;
  location: string;
  attendees: number;
  maxAttendees: number;
  description?: string;
  image?: string;
  isRegistered?: boolean;
}

export interface BlogFilters {
  search: string;
  tags: string[];
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface FeedApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    feeds: Blog[];
  };
}

export interface FeedApiError {
  statusCode: string;
  message: string;
  timestamp: string;
}

// New interfaces for posting comments
export interface PostCommentRequest {
  content: string;
}

export interface PostCommentResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: null;
}

export interface PostCommentError {
  statusCode: string;
  message: string;
  timestamp: string;
}

// New interfaces for posting replies
export interface PostReplyRequest {
  content: string;
}

export interface PostReplyResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: null;
}

export interface PostReplyError {
  statusCode: string;
  message: string;
  timestamp: string;
}

// New interfaces for liking/unliking feeds
export interface FeedLikeResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    blogId: number;
    isLiked: boolean;
    totalLikes: number;
  };
}

export interface FeedLikeError {
  statusCode: string;
  message: string;
  timestamp: string;
}

// New interfaces for creating feeds
export interface CreateFeedRequest {
  content: string;
  visibility: 'college' | 'public' | 'private';
}

export interface CreateFeedResponse {
  statusCode: string;
  message: string;
  timestamp: string;
}

export interface CreateFeedError {
  statusCode: string;
  message: string;
  timestamp: string;
}

// New interfaces for delete blog
export interface DeleteBlogResponse {
  statusCode: string;
  message: string;
  timestamp: string;
}

// New interfaces for like/unlike comment
export interface CommentLikeResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    blogId: number;
    isLiked: boolean;
    totalLikes: number;
  };
}

// New interfaces for delete comment
export interface DeleteCommentResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: null;
}

// New interfaces for delete reply
export interface DeleteReplyResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: null;
}
