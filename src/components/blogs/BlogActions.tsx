'use client';

import React from 'react';
import { 
  Box, 
  IconButton, 
  Typography, 
  Tooltip,
  Snackbar,
  Alert,
  CircularProgress
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SendIcon from '@mui/icons-material/Send';

interface BlogActionsProps {
  blogId: number;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  onLike: (blogId: number, isLiked: boolean) => void;
  onComment: (blogId: number) => void;
  onShare?: (blogId: number) => void;
  showLabels?: boolean;
  size?: 'small' | 'medium' | 'large';
  likingBlogs?: Set<string>;
}

export default function BlogActions({
  blogId,
  likes,
  comments,
  shares,
  isLiked,
  onLike,
  onComment,
  onShare,
  showLabels = true,
  size = 'medium',
  likingBlogs = new Set()
}: BlogActionsProps) {
  const [showCopySuccess, setShowCopySuccess] = React.useState(false);
  const [copySuccessMessage, setCopySuccessMessage] = React.useState('');

  const iconSizes = {
    small: { width: 20, height: 20 },
    medium: { width: 22, height: 22 },
    large: { width: 24, height: 24 }
  };

  const textSizes = {
    small: 'caption',
    medium: 'body2',
    large: 'body1'
  } as const;

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent event from bubbling up to parent card
    onLike(blogId, !isLiked);
  };

  const handleComment = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent event from bubbling up to parent card
    onComment(blogId);
  };

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent event from bubbling up to parent card
    try {
      const blogUrl = `${window.location.origin}/blogs/${blogId}`;
      await navigator.clipboard.writeText(blogUrl);
      setCopySuccessMessage('Blog link copied to clipboard!');
      setShowCopySuccess(true);
    } catch (err) {
      setCopySuccessMessage('Failed to copy link');
      setShowCopySuccess(true);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent event from bubbling up to parent card
    if (onShare) {
      onShare(blogId);
    } else {
      // Default share behavior
      if (navigator.share) {
        navigator.share({
          title: 'Check out this blog post',
          url: `${window.location.origin}/blogs/${blogId}`,
        });
      } else {
        handleCopyLink(e);
      }
    }
  };

  return (
    <>
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: '425px'
      }}>
        {/* Comment Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Tooltip title="Comment">
            <IconButton
              onClick={handleComment}
              size="small"
              sx={{
                color: '#536471',
                '&:hover': {
                  bgcolor: 'rgba(29, 155, 240, 0.1)',
                  color: '#1d9bf0'
                },
                transition: 'all 0.2s ease-in-out',
                p: 1
              }}
            >
              <ChatBubbleOutlineIcon sx={iconSizes[size]} />
            </IconButton>
          </Tooltip>
          {showLabels && (
            <Typography 
              variant={textSizes[size]} 
              sx={{ 
                color: '#536471',
                minWidth: 'fit-content',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 400
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleComment(e);
              }}
            >
              {comments > 0 ? comments : ''}
            </Typography>
          )}
        </Box>

        {/* Like Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Tooltip title={isLiked ? 'Unlike' : 'Like'}>
            <IconButton
              onClick={handleLike}
              disabled={likingBlogs.has(blogId)}
              size="small"
              sx={{
                color: isLiked ? '#f91880' : '#536471',
                '&:hover': {
                  bgcolor: isLiked ? 'rgba(249, 24, 128, 0.1)' : 'rgba(249, 24, 128, 0.1)',
                  color: isLiked ? '#f91880' : '#f91880'
                },
                '&:disabled': {
                  opacity: 0.6,
                  cursor: 'not-allowed'
                },
                transition: 'all 0.2s ease-in-out',
                p: 1
              }}
            >
              {likingBlogs.has(blogId) ? (
                <CircularProgress size={iconSizes[size].width} color="inherit" />
              ) : isLiked ? (
                <FavoriteIcon sx={iconSizes[size]} />
              ) : (
                <FavoriteBorderIcon sx={iconSizes[size]} />
              )}
            </IconButton>
          </Tooltip>
          {showLabels && (
            <Typography 
              variant={textSizes[size]} 
              sx={{ 
                color: '#536471',
                minWidth: 'fit-content',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 400
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!likingBlogs.has(blogId)) {
                  handleLike(e);
                }
              }}
            >
              {likes > 0 ? likes : ''}
            </Typography>
          )}
        </Box>

        {/* Copy Link Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Tooltip title="Copy link">
            <IconButton
              onClick={handleCopyLink}
              size="small"
              sx={{
                color: '#536471',
                '&:hover': {
                  bgcolor: 'rgba(0, 186, 124, 0.1)',
                  color: '#00ba7c'
                },
                transition: 'all 0.2s ease-in-out',
                p: 1
              }}
            >
              <ContentCopyIcon sx={iconSizes[size]} />
            </IconButton>
          </Tooltip>
          {showLabels && (
            <Typography 
              variant={textSizes[size]} 
              sx={{ 
                color: '#536471',
                minWidth: 'fit-content',
                fontSize: '0.8rem',
                fontWeight: 400
              }}
            >
              {shares > 0 ? shares : ''}
            </Typography>
          )}
        </Box>

        {/* Share Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Tooltip title="Share">
            <IconButton
              onClick={handleShare}
              size="small"
              sx={{
                color: '#536471',
                '&:hover': {
                  bgcolor: 'rgba(29, 155, 240, 0.1)',
                  color: '#1d9bf0'
                },
                transition: 'all 0.2s ease-in-out',
                p: 1
              }}
            >
              <SendIcon sx={iconSizes[size]} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Copy Success Snackbar */}
      <Snackbar
        open={showCopySuccess}
        autoHideDuration={3000}
        onClose={() => setShowCopySuccess(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setShowCopySuccess(false)} 
          severity="success" 
          sx={{ width: '100%' }}
        >
          {copySuccessMessage}
        </Alert>
      </Snackbar>
    </>
  );
}
