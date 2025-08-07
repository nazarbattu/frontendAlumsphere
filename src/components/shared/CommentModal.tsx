"use client";

import React, { useState } from 'react';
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
  Card
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import SendIcon from '@mui/icons-material/Send';
import LocationOnIcon from '@mui/icons-material/LocationOn';

interface Comment {
  id: string;
  author: string;
  authorAvatar?: string;
  content: string;
  timestamp: string;
  likes: number;
  isLiked: boolean;
}

interface Post {
  id: string;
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
}

export default function CommentModal({ open, onClose, post, onLikePost }: CommentModalProps) {
  const [newComment, setNewComment] = useState('');
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set());
  const [likedPost, setLikedPost] = useState(false);

  // Update likedPost state when post changes
  React.useEffect(() => {
    if (post) {
      setLikedPost(post.isLiked || false);
    }
  }, [post]);

  // Mock comments data
  const [comments, setComments] = useState<Comment[]>([
    {
      id: '1',
      author: 'John Doe',
      content: 'This is amazing! The AI-powered analytics dashboard sounds revolutionary.',
      timestamp: '2 hours ago',
      likes: 5,
      isLiked: false
    },
    {
      id: '2',
      author: 'Jane Smith',
      content: 'Can\'t wait to see this in action! The team must be really proud.',
      timestamp: '1 hour ago',
      likes: 3,
      isLiked: true
    },
    {
      id: '3',
      author: 'Mike Johnson',
      content: 'This will definitely improve our workflow. Great job!',
      timestamp: '30 minutes ago',
      likes: 2,
      isLiked: false
    }
  ]);

  const handleLikeComment = (commentId: string) => {
    setLikedComments(prev => {
      const newLiked = new Set(prev);
      if (newLiked.has(commentId)) {
        newLiked.delete(commentId);
      } else {
        newLiked.add(commentId);
      }
      return newLiked;
    });
  };

  const handleLikePost = () => {
    const newLikedState = !likedPost;
    setLikedPost(newLikedState);
    
    // Call the parent callback to update the main state
    if (post && onLikePost) {
      onLikePost(post.id, newLikedState);
    }
  };

  const handleSubmitComment = () => {
    if (newComment.trim()) {
      const newCommentObj: Comment = {
        id: Date.now().toString(),
        author: 'Current User',
        content: newComment,
        timestamp: 'Just now',
        likes: 0,
        isLiked: false
      };
      setComments([newCommentObj, ...comments]);
      setNewComment('');
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return timestamp;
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

          {/* Post Actions */}
          <Box sx={{ 
            p: 3, 
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}>
            <Button
              startIcon={likedPost ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              onClick={handleLikePost}
              size="small"
              sx={{
                color: likedPost ? '#e91e63' : '#666',
                textTransform: 'none',
                fontWeight: 500,
                minWidth: 'auto',
                px: 1,
                '&:hover': {
                  bgcolor: likedPost ? 'rgba(233, 30, 99, 0.1)' : 'rgba(0,0,0,0.05)'
                }
              }}
            >
              {post.likes + (likedPost && !post.isLiked ? 1 : !likedPost && post.isLiked ? -1 : 0)}
            </Button>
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
              Comments ({comments.length})
            </Typography>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Comments List */}
          <Box sx={{ 
            flex: 1, 
            overflow: 'auto',
            p: 2
          }}>
            {comments.map((comment) => (
              <Card key={comment.id} sx={{ 
                mb: 2, 
                p: 2,
                borderRadius: 2,
                border: '1px solid #f0f0f0'
              }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Avatar 
                    src={comment.authorAvatar}
                    sx={{ 
                      width: 32, 
                      height: 32, 
                      bgcolor: '#4c064c', 
                      color: '#fff',
                      fontSize: '0.8rem'
                    }}
                  >
                    {comment.author[0]}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                        {comment.author}
                      </Typography>
                      <Typography sx={{ color: '#666', fontSize: '0.75rem' }}>
                        {formatTimestamp(comment.timestamp)}
                      </Typography>
                    </Box>
                    <Typography sx={{ 
                      fontSize: '0.9rem',
                      lineHeight: 1.4,
                      color: '#333',
                      mb: 1
                    }}>
                      {comment.content}
                    </Typography>
                    <Button
                      startIcon={likedComments.has(comment.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                      onClick={() => handleLikeComment(comment.id)}
                      size="small"
                      sx={{
                        color: likedComments.has(comment.id) ? '#e91e63' : '#666',
                        textTransform: 'none',
                        fontWeight: 500,
                        minWidth: 'auto',
                        px: 1,
                        fontSize: '0.75rem',
                        '&:hover': {
                          bgcolor: likedComments.has(comment.id) ? 'rgba(233, 30, 99, 0.1)' : 'rgba(0,0,0,0.05)'
                        }
                      }}
                    >
                      {comment.likes + (likedComments.has(comment.id) && !comment.isLiked ? 1 : likedComments.has(comment.id) === false && comment.isLiked ? -1 : 0)}
                    </Button>
                  </Box>
                </Box>
              </Card>
            ))}
          </Box>

          {/* Comment Input */}
          <Box sx={{ 
            p: 3, 
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            gap: 2,
            alignItems: 'flex-end'
          }}>
            <TextField
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              multiline
              maxRows={3}
              fullWidth
              size="small"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2
                }
              }}
            />
            <Button
              variant="contained"
              onClick={handleSubmitComment}
              disabled={!newComment.trim()}
              startIcon={<SendIcon />}
              sx={{
                bgcolor: '#8e24aa',
                '&:hover': { bgcolor: '#7b1fa2' },
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                minWidth: 'auto',
                px: 2
              }}
            >
              Post
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
} 