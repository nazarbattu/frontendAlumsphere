'use client';

import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Avatar
} from '@mui/material';
import { Blog } from '../../features/Blogs/BlogTypes';
import BlogActions from './BlogActions';

interface BlogCardProps {
  blog: Blog;
  onLike: (blogId: string, isLiked: boolean) => void;
  onComment: (blogId: string) => void;
  onShare?: (blogId: string) => void;
  onClick?: (blog: Blog) => void;
  likingBlogs?: Set<string>;
}

export default function BlogCard({
  blog,
  onLike,
  onComment,
  onShare,
  onClick,
  likingBlogs = new Set()
}: BlogCardProps) {
  const handleCardClick = () => {
    if (onClick) {
      onClick(blog);
    }
  };

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Could open image in full screen or lightbox
  };

  const renderImages = () => {
    // Use media array from new structure, fallback to images for backward compatibility
    const images = blog.media && blog.media.length > 0 ? blog.media : blog.images;
    if (!images || images.length === 0) return null;

    if (images.length === 1) {
      return (
        <Box sx={{ mt: 2, mb: 1 }}>
          <Box
            component="img"
            src={images[0]}
            alt="Blog content"
            sx={{
              cursor: 'pointer',
              objectFit: 'cover',
              width: '100%',
              maxHeight: '400px',
              borderRadius: '16px',
              border: '1px solid #e1e8ed',
              '&:hover': {
                opacity: 0.9
              },
              transition: 'opacity 0.2s ease-in-out'
            }}
            onClick={handleImageClick}
          />
        </Box>
      );
    }

    // Multiple images grid layout - Twitter style
    return (
      <Box sx={{ mt: 2, mb: 1 }}>
        <Grid container spacing={1} sx={{ width: '100%' }}>
          {images.slice(0, 4).map((image, index) => (
            <Grid item key={index} xs={images.length === 2 ? 6 : images.length === 3 ? 4 : 6}>
              <Box sx={{ position: 'relative' }}>
                <Box
                  component="img"
                  src={image}
                  alt={`Blog content ${index + 1}`}
                  sx={{
                    cursor: 'pointer',
                    objectFit: 'cover',
                    width: '100%',
                    height: images.length === 1 ? 400 : 
                           images.length === 2 ? 200 : 
                           images.length === 3 ? 130 : 100,
                    borderRadius: '16px',
                    border: '1px solid #e1e8ed',
                    '&:hover': {
                      opacity: 0.9
                    },
                    transition: 'opacity 0.2s ease-in-out'
                  }}
                  onClick={handleImageClick}
                />
                {/* Overlay for images beyond 4th to show count */}
                {index === 3 && images.length > 4 && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      bgcolor: 'rgba(0,0,0,0.7)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '16px',
                      color: '#fff',
                      fontSize: '1.2rem',
                      fontWeight: 'bold'
                    }}
                  >
                    +{images.length - 4}
                  </Box>
                )}
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  };

  return (
    <Card
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease-in-out',
        '&:hover': onClick ? {
          bgcolor: 'rgba(0, 0, 0, 0.02)'
        } : {},
        height: 'fit-content',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 0,
        border: '1px solid #e1e8ed',
        borderLeft: 'none',
        borderRight: 'none',
        bgcolor: '#ffffff',
        boxShadow: 'none',
        mb: 0,
        '&:last-child': {
          borderBottom: '1px solid #e1e8ed'
        }
      }}
      onClick={handleCardClick}
    >
      <CardContent sx={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        p: 0,
        '&:last-child': { pb: 0 }
      }}>
        {/* Twitter-style layout */}
        <Box sx={{ display: 'flex', gap: 2, p: 3, pb: 1 }}>
          {/* Avatar */}
          <Avatar
            src={blog.author?.avatar}
            sx={{
              width: 48,
              height: 48,
              bgcolor: '#1da1f2',
              color: '#fff',
              fontSize: '1.2rem',
              fontWeight: 'bold',
              flexShrink: 0
            }}
          >
            {blog.userName?.[0] || blog.author?.name?.[0] || 'U'}
          </Avatar>

          {/* Content */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  color: '#0f1419',
                  fontSize: '0.95rem',
                  lineHeight: 1.2
                }}
              >
                {blog.userName || blog.author?.name || 'Anonymous User'}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: '#536471',
                  fontSize: '0.85rem'
                }}
              >
                ·
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: '#536471',
                  fontSize: '0.85rem'
                }}
              >
                {blog.dateTimePosted 
                  ? new Date(blog.dateTimePosted).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })
                  : blog.createdAt 
                    ? new Date(blog.createdAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric' 
                      })
                    : 'Unknown date'
                }
              </Typography>
            </Box>

            {/* Blog Content Text - Twitter style */}
            <Typography
              variant="body1"
              sx={{
                color: '#0f1419',
                lineHeight: 1.5,
                fontSize: '0.95rem',
                mb: 0,
                fontWeight: 400,
                wordBreak: 'break-word'
              }}
            >
              {blog.content}
            </Typography>

            {/* Blog Images */}
            {renderImages()}

            {/* Blog Actions - Twitter style */}
            <Box sx={{ mt: 2, ml: -1 }}>
              <BlogActions
                blogId={blog.feedId || blog.id || ''}
                likes={blog.heartCount || blog.likes || 0}
                comments={blog.commentCount || blog.comments || 0}
                shares={blog.shares || 0}
                isLiked={blog.isLiked || false}
                onLike={onLike}
                onComment={onComment}
                onShare={onShare}
                showLabels={true}
                size="medium"
                likingBlogs={likingBlogs}
              />
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
