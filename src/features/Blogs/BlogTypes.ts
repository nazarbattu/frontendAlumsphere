export interface User {
  id: string;
  name: string;
  avatar?: string;
  email: string;
}

export interface Blog {
  feedId: string;
  userId: string;
  userName: string;
  dateTimePosted: string;
  content: string;
  media: string[];
  heartCount: number;
  commentCount: number;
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
  isLiked?: boolean;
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
  userId: string;
  userData: {
    firstName: string;
    lastName: string;
    email: string;
  };
  commentId: string;
  dateTimePosted: string;
  heartCount: number;
  commentBody: string;
}

// New API reply structure
export interface ApiReply {
  userId: string;
  userData: {
    firstName: string;
    lastName: string;
    email: string;
  };
  commentId: string;
  heartCount: number;
  dateTimePosted: string;
  replyBody: string;
  replyId: string;
}

export interface ReplyApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    replies: ApiReply[];
  };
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

export interface CommentApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    comments: ApiComment[];
  };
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

export interface FeedApiError {
  statusCode: string;
  message: string;
  timestamp: string;
}

// New interfaces for posting comments
export interface PostCommentRequest {
  feedId: string;
  body: string;
}

export interface PostCommentResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    comment: {
      feed: string;
      author: string;
      body: string;
      _id: string;
      createdAt: string;
      updatedAt: string;
    };
  };
}

export interface PostCommentError {
  statusCode: string;
  message: string;
  timestamp: string;
}

// New interfaces for posting replies
export interface PostReplyRequest {
  commentId: string;
  body: string;
}

export interface PostReplyResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    reply: {
      feed: string;
      comment: string;
      author: string;
      body: string;
      _id: string;
      createdAt: string;
      updatedAt: string;
    };
  };
}

export interface PostReplyError {
  statusCode: string;
  message: string;
  timestamp: string;
}

// New interfaces for liking/unliking feeds
export interface FeedLikeRequest {
  feedId: string;
}

export interface FeedLikeResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    liked: boolean;
    heartCount: number;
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
  media: string[];
  visibility: 'college' | 'public' | 'private';
}

export interface CreateFeedResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    feed: {
      _id: string;
      college: string;
      author: {
        _id: string;
        profile: {
          firstName: string;
          lastName: string;
        };
      };
      content: string;
      media: string[];
      visibility: string;
      createdAt: string;
      updatedAt: string;
    };
  };
}

export interface CreateFeedError {
  statusCode: string;
  message: string;
  timestamp: string;
}
