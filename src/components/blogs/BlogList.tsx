'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  TextField,
  InputAdornment,
  Typography,
  CircularProgress,
  Alert,
  Button,
  IconButton
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { Blog, BlogFilters } from '../../features/Blogs/BlogTypes';
import { filterBlogs } from '../../features/Blogs/BlogUtils';
import BlogCard from './BlogCard';

interface BlogListProps {
  blogs: Blog[];
  onLike: (blogId: number, isLiked: boolean) => void;
  onComment: (blogId: number) => void;
  onShare?: (blogId: number) => void;
  onBlogClick?: (blog: Blog) => void;
  onCreateBlog?: () => void;
  isLoading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  likingBlogs?: Set<string>;
}

export default function BlogList({
  blogs,
  onLike,
  onComment,
  onShare,
  onBlogClick,
  onCreateBlog,
  isLoading = false,
  hasMore = false,
  onLoadMore,
  likingBlogs = new Set()
}: BlogListProps) {
  // Remove filters state since search is disabled
  const [filteredBlogs, setFilteredBlogs] = useState<Blog[]>([]);
  const [searchText, setSearchText] = useState(''); // Add state for search text to control clear icon visibility

  // Set filtered blogs to all blogs since no filtering is needed
  useEffect(() => {
    setFilteredBlogs(blogs);
  }, [blogs]);

  // Handle search input change (for demo purposes, since search is disabled)
  const handleSearchChange = (value: string) => {
    setSearchText(value);
  };

  // Clear search text
  const clearSearch = () => {
    setSearchText('');
  };

  // Intersection Observer for infinite scroll
  const observer = React.useRef<IntersectionObserver>();
  const lastBlogElementRef = useCallback((node: HTMLDivElement) => {
    if (isLoading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && onLoadMore) {
        onLoadMore();
      }
    });
    if (node) observer.current.observe(node);
  }, [isLoading, hasMore, onLoadMore]);

  if (blogs.length === 0 && !isLoading) {
    return (
      <Box sx={{ 
        p: 4, 
        textAlign: 'center',
        color: '#666'
      }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          No blogs yet
        </Typography>
        <Typography variant="body2" sx={{ mb: 3 }}>
          Be the first to share your story with the alumni community!
        </Typography>
        {onCreateBlog && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onCreateBlog}
            sx={{
              bgcolor: '#330536',
              '&:hover': { bgcolor: '#2a042d' }
            }}
          >
            Create Your First Blog
          </Button>
        )}
      </Box>
    );
  }

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      bgcolor: '#ffffff'
    }}>
      {/* Header with Search and Filters */}
      <Box sx={{ 
        p: 3, 
        pb: 2,
        borderBottom: '1px solid #e1e8ed',
        bgcolor: '#ffffff',
        flexShrink: 0
      }}>
        {/* Search and Create Blog Row */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
          {/* Search Input */}
          <Box sx={{ flex: 1, position: 'relative' }}>
            <TextField
              fullWidth
              placeholder="Search blogs..."
              value={searchText} // Disable search input
              onChange={(e) => handleSearchChange(e.target.value)} // Disable search input
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#536471' }} />
                  </InputAdornment>
                ),
                endAdornment: searchText && (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={clearSearch}
                      sx={{ color: '#536471' }}
                    >
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                ),
                sx: {
                  bgcolor: '#eff3f4',
                  borderRadius: '25px',
                  height: '40px',
                  '& fieldset': { border: 'none' },
                  '&:hover': {
                    bgcolor: '#e1e8ed'
                  },
                  '&.Mui-focused': {
                    bgcolor: '#ffffff',
                    boxShadow: '0 0 0 2px #1d9bf0'
                  }
                }
              }}
            />
          </Box>

          {/* Create Blog Button */}
          {onCreateBlog && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={onCreateBlog}
              sx={{
                bgcolor: '#1d9bf0',
                color: '#ffffff',
                borderRadius: '25px',
                px: 3,
                height: '40px',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: '#1a8cd8'
                }
              }}
            >
              Create Blog
            </Button>
          )}
        </Box>

        {/* Clear Filters Button */}
        {/* Removed as search is disabled */}
      </Box>

      {/* Blogs List */}
      <Box sx={{ 
        flex: 1, 
        overflow: 'auto',
        bgcolor: '#ffffff'
      }}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress sx={{ color: '#1d9bf0' }} />
          </Box>
        ) : filteredBlogs.length === 0 ? (
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            p: 4,
            textAlign: 'center'
          }}>
            <Typography variant="h6" sx={{ color: '#536471', mb: 1 }}>
              No blogs found
            </Typography>
            <Typography variant="body2" sx={{ color: '#536471' }}>
              Be the first to share your thoughts!
            </Typography>
          </Box>
        ) : (
          <Box>
            {filteredBlogs.map((blog, index) => (
              <Box key={blog.feedId || blog.id} ref={index === filteredBlogs.length - 1 ? lastBlogElementRef : null}>
                <BlogCard
                  blog={blog}
                  onLike={onLike}
                  onComment={onComment}
                  onShare={onShare}
                  onClick={onBlogClick}
                  likingBlogs={likingBlogs}
                />
              </Box>
            ))}
            
            {/* Load More Indicator */}
            {hasMore && (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress 
                  size={24} 
                  sx={{ color: '#1d9bf0' }} 
                />
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
