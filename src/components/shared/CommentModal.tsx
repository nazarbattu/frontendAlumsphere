"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Dialog, 
  DialogContent, 
  Box, 
  Typography, 
  Avatar, 
  TextField, 
  Button, 
  IconButton, 
  Divider,
  Chip,
  Card,
  Collapse,
  CircularProgress,
  Alert
} from '@mui/material';
import { useUser } from '@/contexts/UserContext';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import ReplyIcon from '@mui/icons-material/Reply';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { ApiComment, ApiReply } from '../../features/Blogs/BlogTypes';
import { getComments, postComment } from '../../services/comments';
import { getReplies, postReply } from '../../services/replies';

interface Comment {
  id: string;
  author: string;
  authorAvatar?: string;
  content: string;
  timestamp: string;
  replies: Comment[];
  parentId?: string;
}

interface Post {
  id: string | number;
  content: string;
  channel: string;
  timestamp: string;
  images?: string[];
  links?: string[];
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  type: 'text' | 'image' | 'link' | 'announcement';
  tags?: string[];
  author?: string;
  authorAvatar?: string;
}

interface CommentModalProps {
  open: boolean;
  onClose: () => void;
  post: Post | null;
  onLikePost?: (postId: string, isLiked: boolean) => void;
  onCommentAdded?: (postId: string) => void;
}

export default function CommentModal({ open, onClose, post, onLikePost, onCommentAdded }: CommentModalProps) {
  const { user } = useUser();
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  
  // New state for API comments
  const [apiComments, setApiComments] = useState<ApiComment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMoreComments, setHasMoreComments] = useState(true);
  
  // New state for API replies
  const [apiReplies, setApiReplies] = useState<Map<string, ApiReply[]>>(new Map());
  const [repliesLoading, setRepliesLoading] = useState<Set<string>>(new Set());
  const [repliesError, setRepliesError] = useState<Map<string, string>>(new Map());
  const [repliesPagination, setRepliesPagination] = useState<Map<string, { page: number; hasMore: boolean }>>(new Map());
  
  // State for posting comments
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [isReloadingComments, setIsReloadingComments] = useState(false);
  const reloadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isPostingCommentRef = useRef(false);

  // Mock comments data with replies (keeping for backward compatibility)
  const [comments, setComments] = useState<Comment[]>([
    {
      id: '1',
      author: 'John Doe',
      content: 'This is amazing! The AI-powered analytics dashboard sounds revolutionary.',
      timestamp: '2 hours ago',
      replies: [
        {
          id: '1-1',
          author: 'Sarah Johnson',
          content: 'Absolutely! The potential applications are endless.',
          timestamp: '1 hour ago',
          replies: [],
          parentId: '1'
        },
        {
          id: '1-2',
          author: 'Mike Chen',
          content: 'I agree, this could revolutionize how we approach data analysis.',
          timestamp: '45 minutes ago',
          replies: [],
          parentId: '1'
        }
      ]
    },
    {
      id: '2',
      author: 'Emily Rodriguez',
      content: 'The integration with existing systems looks seamless. Great work!',
      timestamp: '3 hours ago',
      replies: [
        {
          id: '2-1',
          author: 'David Kim',
          content: 'Yes, the API design is very clean and well-documented.',
          timestamp: '2 hours ago',
          replies: [],
          parentId: '2'
        }
      ]
    },
    {
      id: '3',
      author: 'Alex Thompson',
      content: 'This will definitely help streamline our workflow. Looking forward to trying it out!',
      timestamp: '4 hours ago',
      replies: []
    }
  ]);

  // Load comments when modal opens
  useEffect(() => {
    // Don't reload comments if we're in the middle of posting a comment
    if (isPostingCommentRef.current) {
      return;
    }
    
    if (open && post) {
      // Reset states when modal opens
      setApiComments([]);
      setCommentsError(null);
      setCurrentPage(1);
      setHasMoreComments(true);
      setExpandedReplies(new Set());
      setApiReplies(new Map());
      setRepliesLoading(new Set());
      setRepliesError(new Map());
      setRepliesPagination(new Map());
      setIsReloadingComments(false);
      
      // Load fresh comments
      loadComments('useEffect');
    }
  }, [open, post]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (reloadingTimeoutRef.current) {
        clearTimeout(reloadingTimeoutRef.current);
      }
    };
  }, []);

  // Load initial comments
  const loadComments = async (source = 'unknown') => {
    if (!post) {
      return;
    }
    
    if (isReloadingComments) {
      return;
    }
    
    // Don't load comments if we're in the middle of posting a comment (unless it's from commentPosted)
    if (isPostingCommentRef.current && source !== 'commentPosted') {
      return;
    }
    
    setIsReloadingComments(true);
    setIsLoadingComments(true);
    setCommentsError(null);
    try {
      const response = await getComments({ 
        blogId: Number(post.id), 
        page: 0, 
        size: 20 
      });
      setApiComments(response.comments);
      setHasMoreComments(response.comments.length === 20);
      setCurrentPage(0);
    } catch (error: any) {
      console.error('Error loading comments:', error);
      setCommentsError(error.message || 'Failed to load comments');
    } finally {
      setIsLoadingComments(false);
      setIsReloadingComments(false);
    }
  };

  // Load more comments for infinite scroll
  const loadMoreComments = async () => {
    if (!post || isLoadingMore || !hasMoreComments) return;
    
    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      const response = await getComments({ 
        blogId: Number(post.id), 
        page: nextPage, 
        size: 20 
      });
      
      setApiComments(prev => [...prev, ...response.comments]);
      setHasMoreComments(response.comments.length === 20);
      setCurrentPage(nextPage);
    } catch (error: any) {
      console.error('Error loading more comments:', error);
      setCommentsError(error.message || 'Failed to load more comments');
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Load replies for a specific comment
  const loadReplies = async (commentId: string, page: number = 0) => {
    if (page === 0) {
      setRepliesLoading(prev => new Set(prev).add(commentId));
      setRepliesError(prev => {
        const newMap = new Map(prev);
        newMap.delete(commentId);
        return newMap;
      });
    }
    
    try {
      const response = await getReplies({ 
        commentId: Number(commentId), 
        page, 
        size: 20 
      });
      
      setApiReplies(prev => {
        const newMap = new Map(prev);
        if (page === 0) {
          newMap.set(commentId, response.replies);
        } else {
          const existingReplies = newMap.get(commentId) || [];
          newMap.set(commentId, [...existingReplies, ...response.replies]);
        }
        return newMap;
      });
      
      setRepliesPagination(prev => {
        const newMap = new Map(prev);
        newMap.set(commentId, {
          page,
          hasMore: response.replies.length === 20
        });
        return newMap;
      });
    } catch (error: any) {
      console.error('Error loading replies:', error);
      setRepliesError(prev => {
        const newMap = new Map(prev);
        newMap.set(commentId, error.message || 'Failed to load replies');
        return newMap;
      });
    } finally {
      if (page === 0) {
        setRepliesLoading(prev => {
          const newSet = new Set(prev);
          newSet.delete(commentId);
          return newSet;
        });
      }
    }
  };

  // Intersection Observer for infinite scroll
  const observer = useRef<IntersectionObserver>();
  const lastCommentElementRef = useCallback((node: HTMLDivElement) => {
    if (isLoadingMore) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMoreComments) {
        loadMoreComments();
      }
    });
    if (node) observer.current.observe(node);
  }, [isLoadingMore, hasMoreComments]);

  // Convert API comment to display format
  const convertApiCommentToDisplay = (apiComment: ApiComment): Comment => {
    return {
      id: apiComment.commentId.toString(),
      author: apiComment.userName,
      authorAvatar: apiComment.userPhotoUrl || undefined,
      content: apiComment.commentBody,
      timestamp: formatTimestamp(apiComment.dateTimePosted),
      replies: [], // Will be populated from API replies
      parentId: undefined
    };
  };

  // Convert API reply to display format
  const convertApiReplyToDisplay = (apiReply: ApiReply): Comment => {
    return {
      id: apiReply.replyId.toString(),
      author: apiReply.userName,
      authorAvatar: apiReply.userPhotoUrl || undefined,
      content: apiReply.replyBody,
      timestamp: formatTimestamp(apiReply.dateTimePosted),
      replies: [],
      parentId: apiReply.commentId.toString()
    };
  };

  const formatTimestamp = (timestamp: string) => {
    // If timestamp is already a formatted string (like "2 hours ago"), return as-is
    if (timestamp.includes('ago') || timestamp.includes('Just now')) {
      return timestamp;
    }

    try {
      const date = new Date(timestamp);
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return 'Invalid date';
      }
      
      const now = new Date();
      const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
      
      if (diffInSeconds < 60) {
        return 'Just now';
      } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
      } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
      } else if (diffInSeconds < 2592000) { // 30 days
        const days = Math.floor(diffInSeconds / 86400);
        return `${days} day${days > 1 ? 's' : ''} ago`;
      } else if (diffInSeconds < 31536000) { // 1 year
        const months = Math.floor(diffInSeconds / 2592000);
        return `${months} month${months > 1 ? 's' : ''} ago`;
      } else {
        const years = Math.floor(diffInSeconds / 31536000);
        return `${years} year${years > 1 ? 's' : ''} ago`;
      }
    } catch (error) {
      console.error('Error formatting timestamp:', error, timestamp);
      // Fallback to original timestamp if parsing fails
      return timestamp;
    }
  };

  // Get display comments (API comments converted to display format)
  const displayComments = apiComments.map(convertApiCommentToDisplay);

  const handleSubmitComment = async () => {
    if (!newComment.trim() || !post) return;

    // Check if user is authenticated
    if (!user) {
      alert('Please log in to post comments');
      return;
    }

    setIsPostingComment(true);
    isPostingCommentRef.current = true; // Set flag to prevent useEffect from running
    try {
      if (replyTo) {
        // Post reply using API
        const response = await postReply(Number(replyTo), {
          content: newComment.trim()
        });

        if (response.statusCode === '200') {
          // Reply posted successfully, reload replies for the comment
          await loadReplies(replyTo, 0);
          setNewComment('');
          setReplyTo(null);
        }
      } else {
        // Post comment using API
        const response = await postComment(Number(post.id), {
          content: newComment.trim()
        });

        if (response.statusCode === '200') {
          // Comment posted successfully, reload comments to show the new one
          setNewComment('');
          
          // Clear any existing timeout
          if (reloadingTimeoutRef.current) {
            clearTimeout(reloadingTimeoutRef.current);
          }
          
          // Reload comments after a short delay to ensure database is updated
          reloadingTimeoutRef.current = setTimeout(async () => {
            await loadComments('commentPosted');
            reloadingTimeoutRef.current = null;
          }, 200);
          
          onCommentAdded?.(post.id.toString()); // Call the prop if provided
        }
      }
    } catch (error: any) {
      console.error('Error posting comment/reply:', error);
      // You might want to show an error toast here
      alert(error.message || 'Failed to post comment/reply');
    } finally {
      setIsPostingComment(false);
      // Reset the flag after a delay to allow useEffect to work normally
      setTimeout(() => {
        isPostingCommentRef.current = false;
      }, 500);
    }
  };

  const handleReply = (commentId: string) => {
    setReplyTo(commentId);
  };

  const toggleReplies = (commentId: string) => {
    setExpandedReplies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
        // Load replies when expanding
        if (!apiReplies.has(commentId)) {
          loadReplies(commentId, 0);
        }
      }
      return newSet;
    });
  };

  if (!post) return null;

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      PaperProps={{
        sx: {
          maxHeight: '90vh',
          borderRadius: 2
        }
      }}
    >
      <DialogContent sx={{ p: 0, display: 'flex', height: '90vh' }}>
        {/* Left Side - Post */}
        <Box sx={{ 
          width: '50%', 
          borderRight: '1px solid #e0e0e0',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Post Header */}
          <Box sx={{ 
            p: 3, 
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar 
                src={post.authorAvatar}
                sx={{ 
                  width: 40, 
                  height: 40, 
                  bgcolor: '#4c064c', 
                  color: '#fff', 
                  mr: 2 
                }}
              >
                {post.author?.[0] || 'U'}
              </Avatar>
              <Box>
                <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  {post.author || 'Unknown User'}
                </Typography>
                <Typography sx={{ color: '#666', fontSize: '0.8rem' }}>
                  {formatTimestamp(post.timestamp)}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Post Content */}
          <Box sx={{ flex: 1, p: 3, overflow: 'auto' }}>
            {/* Post Text */}
            <Typography sx={{ 
              mb: 2, 
              lineHeight: 1.6,
              fontSize: '0.95rem',
              color: '#333'
            }}>
              {post.content}
            </Typography>

            {/* Images Grid */}
            {post.images && post.images.length > 0 && (
              <Box sx={{ 
                display: 'grid',
                gap: 1, 
                mb: 2,
                gridTemplateColumns: post.images.length === 1 
                  ? '1fr' 
                  : post.images.length === 2 
                  ? 'repeat(2, 1fr)'
                  : 'repeat(3, 1fr)',
                borderRadius: 2,
                overflow: 'hidden'
              }}>
                {post.images.map((image, imgIndex) => (
                  <Box
                    key={imgIndex}
                    sx={{
                      aspectRatio: post.images!.length === 1 ? '16/9' : '1/1',
                      bgcolor: '#e3f2fd',
                      border: '2px dashed #90caf9',
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#1976d2',
                      fontSize: '2rem'
                    }}
                  >
                    📸
                  </Box>
                ))}
              </Box>
            )}

            {/* Links */}
            {post.links && post.links.map((link, linkIndex) => (
              <Box
                key={linkIndex}
                sx={{
                  border: '1px solid #e0e0e0',
                  borderRadius: 2,
                  p: 2,
                  mb: 2,
                  bgcolor: '#fafafa'
                }}
              >
                <Typography sx={{ 
                  color: '#1976d2',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '0.9rem'
                }}>
                  🔗 {link}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Right Side - Comments */}
        <Box sx={{ 
          width: '50%', 
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Comments Header */}
          <Box sx={{ 
            p: 3, 
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Comments ({displayComments.length})
            </Typography>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Comments List */}
          <Box sx={{ 
            flex: 1, 
            overflow: 'auto',
            p: 3,
            minHeight: '400px' // Consistent minimum height to prevent layout shifts
          }}>
            {/* Loading State */}
            {isLoadingComments && (
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center',
                minHeight: '200px', // Consistent height to prevent layout shift
                p: 4 
              }}>
                <CircularProgress sx={{ color: '#4c064c' }} />
              </Box>
            )}

            {/* Error State */}
            {commentsError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {commentsError}
              </Alert>
            )}

            {/* Comments */}
            {displayComments.map((comment, index) => (
              <Box 
                key={comment.id} 
                ref={index === displayComments.length - 1 ? lastCommentElementRef : null}
                sx={{ mb: 3 }}
              >
                {/* Main Comment */}
                <Card sx={{ 
                  p: 3,
                  borderRadius: 2,
                  border: '1px solid #f0f0f0',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <Box sx={{ display: 'flex', gap: 3 }}>
                    <Avatar 
                      src={comment.authorAvatar}
                      sx={{ 
                        width: 40, 
                        height: 40, 
                        bgcolor: '#4c064c', 
                        color: '#fff',
                        fontSize: '0.9rem'
                      }}
                    >
                      {comment.author[0]}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
                          {comment.author}
                        </Typography>
                        <Typography sx={{ color: '#666', fontSize: '0.8rem' }}>
                          {formatTimestamp(comment.timestamp)}
                        </Typography>
                      </Box>
                      <Typography sx={{ 
                        fontSize: '0.95rem',
                        lineHeight: 1.5,
                        color: '#333',
                        mb: 2
                      }}>
                        {comment.content}
                      </Typography>
                      
                      {/* Comment Actions */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Button
                          startIcon={<ReplyIcon />}
                          onClick={() => handleReply(comment.id)}
                          size="small"
                          sx={{
                            color: '#666',
                            textTransform: 'none',
                            fontWeight: 500,
                            minWidth: 'auto',
                            px: 2,
                            py: 0.5,
                            fontSize: '0.8rem',
                            '&:hover': {
                              bgcolor: 'rgba(0,0,0,0.05)'
                            }
                          }}
                        >
                          Reply
                        </Button>
                      </Box>

                      {/* Reply Input - Inline below comment */}
                      {replyTo === comment.id && (
                        <Box sx={{ 
                          mt: 2, 
                          pt: 2, 
                          borderTop: '1px solid #f0f0f0',
                          display: 'flex',
                          gap: 2,
                          alignItems: 'flex-end'
                        }}>
                          <Avatar 
                            src="/avatars/current-user.jpg"
                            sx={{ 
                              width: 32, 
                              height: 32, 
                              bgcolor: '#4c064c', 
                              color: '#fff',
                              fontSize: '0.8rem'
                            }}
                          >
                            U
                          </Avatar>
                          <Box sx={{ flex: 1, display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                            <TextField
                              placeholder={!user ? "Please log in to reply..." : "Write a reply..."}
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              size="small"
                              fullWidth
                              multiline
                              maxRows={3}
                              disabled={!user}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 2,
                                  fontSize: '0.85rem'
                                }
                              }}
                            />
                            <Button
                              variant="contained"
                              onClick={handleSubmitComment}
                              disabled={!user || !newComment.trim() || isPostingComment}
                              size="small"
                              sx={{
                                bgcolor: '#8e24aa',
                                '&:hover': { bgcolor: '#7b1fa2' },
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600,
                                minWidth: 'auto',
                                px: 2,
                                py: 1,
                                height: 'fit-content'
                              }}
                            >
                              {isPostingComment ? <CircularProgress size={20} color="inherit" /> : 'Reply'}
                            </Button>
                            <Button
                              variant="outlined"
                              onClick={() => setReplyTo(null)}
                              size="small"
                              sx={{
                                borderColor: '#ccc',
                                color: '#666',
                                borderRadius: 2,
                                textTransform: 'none',
                                minWidth: 'auto',
                                px: 2,
                                py: 1,
                                height: 'fit-content',
                                '&:hover': { 
                                  borderColor: '#999',
                                  bgcolor: 'rgba(0,0,0,0.02)'
                                }
                              }}
                            >
                              Cancel
                            </Button>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Card>

                {/* Replies Section - Always show for API comments */}
                <Box sx={{ ml: 6, mt: 2 }}>
                  {/* Show/Hide Replies Button */}
                  <Button
                    onClick={() => toggleReplies(comment.id)}
                    size="small"
                    sx={{
                      color: '#666',
                      textTransform: 'none',
                      fontSize: '0.8rem',
                      mb: 2,
                      px: 2,
                      py: 0.5,
                      '&:hover': { bgcolor: 'rgba(0,0,0,0.05)' }
                    }}
                    endIcon={expandedReplies.has(comment.id) ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  >
                    {expandedReplies.has(comment.id) ? 'Hide' : 'Show'} Replies
                  </Button>

                  {/* Replies Content */}
                  <Collapse in={expandedReplies.has(comment.id)}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {/* Loading State */}
                      {repliesLoading.has(comment.id) && (
                        <Box sx={{ 
                          display: 'flex', 
                          justifyContent: 'center', 
                          alignItems: 'center',
                          minHeight: '60px', // Consistent height to prevent layout shift
                          p: 2 
                        }}>
                          <CircularProgress size={20} sx={{ color: '#4c064c' }} />
                        </Box>
                      )}

                      {/* Error State */}
                      {repliesError.has(comment.id) && (
                        <Alert severity="error" sx={{ mb: 2, fontSize: '0.8rem' }}>
                          {repliesError.get(comment.id)}
                        </Alert>
                      )}

                      {/* API Replies List */}
                      {apiReplies.has(comment.id) && apiReplies.get(comment.id)!.length > 0 && (
                        <>
                          {apiReplies.get(comment.id)!.map((reply) => {
                            const displayReply = convertApiReplyToDisplay(reply);
                            return (
                              <Card key={reply.replyId} sx={{ 
                                p: 2.5,
                                borderRadius: 2,
                                border: '1px solid #f0f0f0',
                                bgcolor: '#fafafa',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                              }}>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                  <Avatar 
                                    src={displayReply.authorAvatar}
                                    sx={{ 
                                      width: 32, 
                                      height: 32,
                                      bgcolor: '#4c064c', 
                                      color: '#fff',
                                      fontSize: '0.8rem'
                                    }}
                                  >
                                    {displayReply.author[0]}
                                  </Avatar>
                                  <Box sx={{ flex: 1 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                      <Typography sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                                        {displayReply.author}
                                      </Typography>
                                      <Typography sx={{ color: '#666', fontSize: '0.7rem' }}>
                                        {formatTimestamp(displayReply.timestamp)}
                                      </Typography>
                                    </Box>
                                    <Typography sx={{ 
                                      fontSize: '0.85rem',
                                      lineHeight: 1.4,
                                      color: '#333',
                                      mb: 1.5
                                    }}>
                                      {displayReply.content}
                                    </Typography>
                                  </Box>
                                </Box>
                              </Card>
                            );
                          })}
                          
                          {/* Load More Replies */}
                          {repliesPagination.get(comment.id)?.hasMore && (
                            <Button
                              onClick={() => {
                                const currentPage = repliesPagination.get(comment.id)?.page || 0;
                                loadReplies(comment.id, currentPage + 1);
                              }}
                              size="small"
                              sx={{ alignSelf: 'center', mt: 1 }}
                            >
                              Load More Replies
                            </Button>
                          )}
                        </>
                      )}

                      {/* No Replies State */}
                      {apiReplies.has(comment.id) && apiReplies.get(comment.id)!.length === 0 && (
                        <Box sx={{ textAlign: 'center', py: 2, color: '#666' }}>
                          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                            No replies yet
                          </Typography>
                        </Box>
                      )}

                      {/* Initial State - Show when replies haven't been loaded yet */}
                      {!apiReplies.has(comment.id) && !repliesLoading.has(comment.id) && (
                        <Box sx={{ textAlign: 'center', py: 2, color: '#666' }}>
                          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                            Click to load replies
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Collapse>
                </Box>
              </Box>
            ))}
            
            {/* Load More Comments Indicator */}
            {hasMoreComments && !isLoadingComments && (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress 
                  size={24} 
                  sx={{ color: '#4c064c' }} 
                />
              </Box>
            )}
          </Box>

          {/* Comment Input */}
          <Box sx={{ 
            p: 3, 
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            gap: 2,
            alignItems: 'flex-end'
          }}>
            <Avatar 
              src="/avatars/current-user.jpg"
              sx={{ 
                width: 40, 
                height: 40, 
                bgcolor: '#4c064c', 
                color: '#fff',
                fontSize: '0.9rem'
              }}
            >
              U
            </Avatar>
            <Box sx={{ flex: 1, display: 'flex', gap: 2, alignItems: 'flex-end' }}>
              <TextField
                placeholder={!user ? "Please log in to comment..." : (replyTo ? "Write a reply..." : "Add a comment...")}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                multiline
                maxRows={3}
                fullWidth
                size="small"
                disabled={!user}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    fontSize: '0.9rem'
                  }
                }}
              />
              <Button
                variant="contained"
                onClick={handleSubmitComment}
                disabled={!user || !newComment.trim() || isPostingComment}
                startIcon={<SendIcon />}
                sx={{
                  bgcolor: '#8e24aa',
                  '&:hover': { bgcolor: '#7b1fa2' },
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  minWidth: 'auto',
                  px: 2,
                  py: 1,
                  height: 'fit-content'
                }}
              >
                {isPostingComment ? <CircularProgress size={20} color="inherit" /> : (replyTo ? 'Reply' : 'Post')}
              </Button>
              {replyTo && (
                <Button
                  variant="outlined"
                  onClick={() => setReplyTo(null)}
                  sx={{
                    borderColor: '#ccc',
                    color: '#666',
                    borderRadius: 2,
                    textTransform: 'none',
                    px: 2,
                    py: 1,
                    height: 'fit-content',
                    '&:hover': { 
                      borderColor: '#999',
                      bgcolor: 'rgba(0,0,0,0.02)'
                    }
                  }}
                >
                  Cancel
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
} 