'use client';

import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Alert } from '@mui/material';
import { Blog, Event, User, CreateFeedRequest } from './BlogTypes';
import { generateMockEvents } from './BlogUtils';
import { getFeeds, createFeed } from '../../services/feeds';
import { toggleFeedLike } from '../../services/feeds';
import BlogList from '../../components/blogs/BlogList';
import UpcomingEvents from '../../components/blogs/UpcomingEvents';
import CreateBlogModal from '../../components/blogs/CreateBlogModal';
import CommentModal from '../../components/shared/CommentModal';
import LoadingOverlay from '../../components/UI/LoadingOverlay';

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [likingBlogs, setLikingBlogs] = useState<Set<string>>(new Set());
  const [currentUser] = useState<User>({
    id: 'current-user',
    name: 'Current User',
    email: 'user@alumsphere.com',
    avatar: '/avatars/current-user.jpg'
  });

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Load feeds from API
        const feedsResponse = await getFeeds({ page: 1, limit: 20 });
        setBlogs(feedsResponse.feeds);
        
        // Safely check pagination with fallback
        if (feedsResponse.pagination) {
          const hasMorePages = feedsResponse.pagination.next !== null && feedsResponse.pagination.next !== undefined;
          setHasMore(hasMorePages);
        } else {
          // Fallback: assume no more pages if pagination is missing
          console.warn('Pagination data missing, assuming no more pages');
          setHasMore(false);
        }
        setCurrentPage(1);
        
        // Load mock events (keeping as requested)
        const mockEvents = generateMockEvents();
        setEvents(mockEvents);
      } catch (error: any) {
        console.error('Error loading blogs:', error);
        setError(error.message || 'Failed to load blogs');
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []);

  // Handle blog like
  const handleBlogLike = async (blogId: string, isLiked: boolean) => {
    // Add to loading set
    setLikingBlogs(prev => new Set(prev).add(blogId));
    
    try {
      // Optimistic update for better UX
      setBlogs(prevBlogs =>
        prevBlogs.map(blog =>
          (blog.feedId === blogId || blog.id === blogId)
            ? {
                ...blog,
                isLiked: !isLiked, // Toggle optimistically
                heartCount: !isLiked ? (blog.heartCount || 0) + 1 : Math.max(0, (blog.heartCount || 0) - 1),
                // Update legacy likes field for backward compatibility
                likes: !isLiked ? (blog.heartCount || 0) + 1 : Math.max(0, (blog.heartCount || 0) - 1)
              }
            : blog
        )
      );

      // Call the API to toggle like status
      const response = await toggleFeedLike({
        feedId: blogId
      });

      if (response.statusCode === '10000') {
        // Update local state with the response from API
        setBlogs(prevBlogs =>
          prevBlogs.map(blog =>
            (blog.feedId === blogId || blog.id === blogId)
              ? {
                  ...blog,
                  isLiked: response.data.liked,
                  heartCount: response.data.heartCount,
                  // Update legacy likes field for backward compatibility
                  likes: response.data.heartCount
                }
              : blog
          )
        );
      }
    } catch (error: any) {
      console.error('Error toggling like:', error);
      
      // Revert the optimistic update on error
      setBlogs(prevBlogs =>
        prevBlogs.map(blog =>
          (blog.feedId === blogId || blog.id === blogId)
            ? {
                ...blog,
                isLiked: isLiked, // Revert to original state
                heartCount: isLiked ? (blog.heartCount || 0) + 1 : Math.max(0, (blog.heartCount || 0) - 1),
                // Update legacy likes field for backward compatibility
                likes: isLiked ? (blog.heartCount || 0) + 1 : Math.max(0, (blog.heartCount || 0) - 1)
              }
            : blog
        )
      );
      
      // You might want to show an error toast here
      alert(error.message || 'Failed to update like status');
    } finally {
      // Remove from loading set
      setLikingBlogs(prev => {
        const newSet = new Set(prev);
        newSet.delete(blogId);
        return newSet;
      });
    }
  };

  // Handle blog comment
  const handleBlogComment = (blogId: string) => {
    const blog = blogs.find(b => b.feedId === blogId || b.id === blogId);
    if (blog) {
      setSelectedBlog(blog);
      setShowCommentModal(true);
    }
  };

  // Handle comment added - update comment count
  const handleCommentAdded = (blogId: string) => {
    setBlogs(prevBlogs =>
      prevBlogs.map(blog =>
        (blog.feedId === blogId || blog.id === blogId)
          ? {
              ...blog,
              commentCount: (blog.commentCount || 0) + 1,
              // Update legacy comments field for backward compatibility
              comments: (blog.comments || 0) + 1
            }
          : blog
      )
    );
  };

  // Handle blog share
  const handleBlogShare = (blogId: string) => {
    // Implement share functionality
    console.log('Sharing blog:', blogId);
  };

  // Handle blog click
  const handleBlogClick = (blog: Blog) => {
    setSelectedBlog(blog);
    setShowCommentModal(true);
  };

  // Handle create blog
  const handleCreateBlog = async (blogData: CreateFeedRequest) => {
    try {
      console.log('Creating blog with data:', blogData);
      setIsLoading(true);
      
      // Call the real API
      const response = await createFeed(blogData);
      
      if (response.statusCode === '10000') {
        // Create a new blog object from the API response
        const newBlog: Blog = {
          feedId: response.data.feed._id,
          userId: response.data.feed.author._id,
          userName: `${response.data.feed.author.profile.firstName} ${response.data.feed.author.profile.lastName}`,
          dateTimePosted: response.data.feed.createdAt,
          content: response.data.feed.content,
          media: response.data.feed.media,
          heartCount: 0,
          commentCount: 0,
          isLiked: false,
          createdAt: new Date(response.data.feed.createdAt),
          updatedAt: new Date(response.data.feed.updatedAt)
        };

        console.log('Blog created successfully:', newBlog);
        // Add the new blog to the beginning of the list
        setBlogs(prevBlogs => [newBlog, ...prevBlogs]);
        setShowCreateModal(false);
      } else {
        throw new Error(response.message || 'Failed to create blog');
      }
    } catch (error: any) {
      console.error('Error creating blog:', error);
      setError(error.message || 'Failed to create blog');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle load more blogs (infinite scroll)
  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      const feedsResponse = await getFeeds({ page: nextPage, limit: 20 });
      
      setBlogs(prevBlogs => [...prevBlogs, ...feedsResponse.feeds]);
      
      // Safely check pagination with fallback
      if (feedsResponse.pagination) {
        const hasMorePages = feedsResponse.pagination.next !== null && feedsResponse.pagination.next !== undefined;
        setHasMore(hasMorePages);
      } else {
        // Fallback: assume no more pages if pagination is missing
        console.warn('Pagination data missing in loadMore, assuming no more pages');
        setHasMore(false);
      }
      setCurrentPage(nextPage);
    } catch (error: any) {
      console.error('Error loading more blogs:', error);
      setError(error.message || 'Failed to load more blogs');
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Handle event RSVP
  const handleEventRSVP = (eventId: string) => {
    setEvents(prevEvents =>
      prevEvents.map(event =>
        event.id === eventId
          ? {
              ...event,
              isRegistered: !event.isRegistered,
              attendees: event.isRegistered ? event.attendees - 1 : event.attendees + 1
            }
          : event
      )
    );
  };

  // Handle event click
  const handleEventClick = (event: Event) => {
    // Implement event details view
    console.log('Event clicked:', event);
  };

  // Handle post like in comment modal
  const handlePostLike = (postId: string, isLiked: boolean) => {
    if (selectedBlog) {
      setSelectedBlog({
        ...selectedBlog,
        isLiked,
        heartCount: isLiked ? (selectedBlog.heartCount || 0) + 1 : Math.max(0, (selectedBlog.heartCount || 0) - 1),
        // Update legacy likes field for backward compatibility
        likes: isLiked ? (selectedBlog.likes || 0) + 1 : Math.max(0, (selectedBlog.likes || 0) - 1)
      });
      
      // Also update the main blogs list
      setBlogs(prevBlogs =>
        prevBlogs.map(blog =>
          (blog.feedId === postId || blog.id === postId)
            ? {
                ...blog,
                isLiked,
                heartCount: isLiked ? (blog.heartCount || 0) + 1 : Math.max(0, (blog.heartCount || 0) - 1),
                // Update legacy likes field for backward compatibility
                likes: isLiked ? (blog.likes || 0) + 1 : Math.max(0, (blog.likes || 0) - 1)
              }
            : blog
        )
      );
    }
  };

  // Show loading overlay for initial load
  if (isLoading) {
    return (
      <Box sx={{ py: 0, height: '100vh', width: '100%', position: 'relative' }}>
        <LoadingOverlay 
          size={80} 
          message="Loading blogs..." 
          showBackdrop={true}
        />
      </Box>
    );
  }

  // Show error state
  if (error) {
    return (
      <Box sx={{ py: 0, height: '100vh', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Alert severity="error" sx={{ maxWidth: 600 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Failed to load blogs</Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>{error}</Typography>
          <button onClick={() => window.location.reload()}>Retry</button>
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 0, height: '100vh', width: '100%' }}>
      {/* Main Content - Two Column Layout */}
      <Box sx={{ 
        display: 'flex', 
        gap: 0, 
        height: 'calc(100vh - 0px)',
        minHeight: 600,
        width: '100%'
      }}>
        {/* Blogs Section - 70% width */}
        <Box sx={{ 
          flex: '0 0 70%',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'white',
          borderRight: '2px solid #e8eaed',
          overflow: 'hidden',
          boxShadow: '2px 0 8px rgba(0,0,0,0.05)'
        }}>
          <BlogList
            blogs={blogs}
            onLike={handleBlogLike}
            onComment={handleBlogComment}
            onShare={handleBlogShare}
            onBlogClick={handleBlogClick}
            onCreateBlog={() => setShowCreateModal(true)}
            isLoading={isLoadingMore}
            hasMore={hasMore}
            onLoadMore={handleLoadMore}
            likingBlogs={likingBlogs}
          />
        </Box>

        {/* Upcoming Events Section - 30% width */}
        <Box sx={{ 
          flex: '0 0 30%',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: '#f8f9fa',
          overflow: 'hidden',
          position: 'relative'
        }}>
          <UpcomingEvents
            events={events}
            onEventClick={handleEventClick}
            onRegister={handleEventRSVP}
          />
        </Box>
      </Box>

      {/* Create Blog Modal */}
      <CreateBlogModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateBlog}
        currentUser={currentUser}
        isLoading={isLoading}
      />

      {/* Comment Modal */}
      <CommentModal
        open={showCommentModal}
        onClose={() => setShowCommentModal(false)}
        post={selectedBlog ? {
          id: selectedBlog.feedId || selectedBlog.id || '',
          content: selectedBlog.content,
          channel: 'blogs',
          timestamp: selectedBlog.dateTimePosted || (selectedBlog.createdAt ? selectedBlog.createdAt.toISOString() : new Date().toISOString()),
          images: selectedBlog.media || selectedBlog.images || [],
          links: [],
          likes: selectedBlog.heartCount || 0,
          comments: selectedBlog.commentCount || 0,
          shares: selectedBlog.shares || 0,
          isLiked: selectedBlog.isLiked || false,
          type: 'text' as const,
          tags: selectedBlog.tags || [],
          author: selectedBlog.userName || 'Anonymous User',
          authorAvatar: selectedBlog.author?.avatar || ''
        } : null}
        onLikePost={handlePostLike}
        onCommentAdded={handleCommentAdded}
      />

      {/* API Integration Info */}
      <Alert 
        severity="success" 
        sx={{ 
          mt: 2,
          '& .MuiAlert-message': {
            fontSize: '0.9rem'
          }
        }}
      >
        <strong>API Integration:</strong> Blogs are now loaded from the real API endpoint. 
        Events remain as mock data for demonstration purposes.
      </Alert>
    </Box>
  );
} 