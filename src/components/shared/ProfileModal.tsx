"use client";
import React, { useEffect, useState } from 'react';
import { Box, Typography, Avatar, Divider, Tabs, Tab, Button, Dialog, DialogContent, IconButton, Card, Chip } from '@mui/material';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import TwitterIcon from '@mui/icons-material/Twitter';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BusinessIcon from '@mui/icons-material/Business';
import SchoolIcon from '@mui/icons-material/School';
import CloseIcon from '@mui/icons-material/Close';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ShareIcon from '@mui/icons-material/Share';
import WorkIcon from '@mui/icons-material/Work';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CommentModal from './CommentModal';
import LoadingOverlay from '../UI/LoadingOverlay';
import ErrorOverlay from '../UI/ErrorOverlay';
import { getUserById, User } from '@/services/users';
import { useToast } from '@/components/UI/Toast';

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

interface JobPosting {
  id: string;
  companyName: string;
  position: string;
  yearsOfExperience: string;
  link: string;
  description: string;
  status: 'OPEN' | 'CLOSED';
  postedDate: string;
  location?: string;
  jobType?: 'Remote' | 'Hybrid' | 'Onsite';
  companyLogo?: string;
}

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  userId: string;
}

export default function ProfileModal({ open, onClose, userId }: ProfileModalProps) {
  const [tab, setTab] = useState(0);
  const { showToast } = useToast();
  
  // Internal state management
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userData, setUserData] = useState<{
    name: string;
    avatar?: string;
    headline?: string;
    location?: string;
    experience?: { company: string; position: string; from: string; to: string }[];
    education?: { college: string; degree: string; specialization: string; from: string; to: string }[];
    social?: { linkedin?: string; twitter?: string; email?: string };
    posts?: Post[];
    jobPostings?: JobPosting[];
  } | null>(null);
  
  // Posts interaction states
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  
  // Comment modal state
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  // Fetch user data when modal opens
  useEffect(() => {
    if (open && userId) {
      fetchUserData();
    }
  }, [open, userId]);

  useEffect(() => {
    if (!open) setTab(0);
  }, [open]);

  // API call function
  const fetchUserData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getUserById(userId);
      const transformedData = transformUserForModal(response.data.user);
      setUserData(transformedData);
    } catch (err: any) {
      console.error('Error fetching user:', err);
      setError('Failed to load user profile');
      showToast('Failed to load user profile', 'error');
      onClose(); // Close modal immediately on error
    } finally {
      setLoading(false);
    }
  };

  // Transform User data to ProfileModal format
  const transformUserForModal = (user: User) => {
    const fullName = `${user.profile?.firstName || ''} ${user.profile?.middleName || ''} ${user.profile?.lastName || ''}`.trim();
    
    return {
      name: fullName || 'N/A',
      avatar: undefined, // No profilePicture in UserProfile type
      headline: 'Alumni', // No headline in UserProfile type
      location: getUserLocation(user),
      experience: user.profile?.professional?.map(exp => ({
        company: exp.company || 'N/A',
        position: exp.position || 'N/A',
        from: formatExperienceDate(exp.startDate, false),
        to: formatExperienceDate(exp.endDate, true)
      })) || [],
      education: user.profile?.collegeEducation ? [{
        college: user.profile.collegeEducation.institution || 'N/A',
        degree: user.profile.collegeEducation.course || 'N/A', // Use course instead of degree
        specialization: user.profile.collegeEducation.fieldOfStudy || 'N/A',
        from: user.profile.collegeEducation.startYear?.toString() || 'N/A',
        to: user.profile.collegeEducation.endYear?.toString() || 'N/A'
      }] : [],
      social: {
        linkedin: 'N/A', // No social in UserProfile type
        twitter: 'N/A', // No social in UserProfile type
        email: user.email || 'N/A'
      },
      posts: [], // Not in API response
      jobPostings: [] // Not in API response
    };
  };

  // Helper function to get user's location
  const getUserLocation = (user: User): string => {
    if (user.profile.location) {
      const { city, state, country } = user.profile.location;
      return [city, state, country].filter(Boolean).join(', ') || 'Not specified';
    }
    
    if (user.profile.professional && user.profile.professional.length > 0) {
      const { city, state, country } = user.profile.professional[0].location;
      return [city, state, country].filter(Boolean).join(', ') || 'Not specified';
    }
    
    return 'Not specified';
  };

  // Post interaction handlers
  const handleLikePost = (postId: string) => {
    setLikedPosts(prev => {
      const newLiked = new Set(prev);
      if (newLiked.has(postId)) {
        newLiked.delete(postId);
      } else {
        newLiked.add(postId);
      }
      return newLiked;
    });

    // Update the post likes count in user data state
    if (userData) {
      setUserData(prevUser => {
        if (!prevUser) return prevUser;
        
        return {
          ...prevUser,
          posts: prevUser.posts?.map(post => {
            if (post.id === postId) {
              const wasLiked = likedPosts.has(postId) || post.isLiked;
              const newLiked = !wasLiked;
              return {
                ...post,
                likes: newLiked ? post.likes + 1 : post.likes - 1,
                isLiked: newLiked
              };
            }
            return post;
          }) || []
        };
      });
    }
  };

  const handleSharePost = (postId: string) => {
    // Copy the post link to clipboard
    const postLink = `${window.location.origin}/post/${postId}`;
    navigator.clipboard.writeText(postLink).then(() => {
      console.log('Post link copied to clipboard:', postLink);
    }).catch(err => {
      console.error('Failed to copy link:', err);
    });
  };

  const handleCommentPost = (postId: string) => {
    const post = userData?.posts?.find(p => p.id === postId);
    if (post && userData) {
      const postWithAuthor = {
        ...post,
        author: userData.name,
        authorAvatar: userData.avatar
      };
      setSelectedPost(postWithAuthor);
      setCommentModalOpen(true);
    }
  };

  const handleJobCardClick = (jobId: string) => {
    // Navigate to jobs board page with the specific job
    window.location.href = `/jobs?jobId=${jobId}`;
  };

  // Format timestamp to relative time
  const formatTimestamp = (timestamp: string) => {
    const timeMap: { [key: string]: string } = {
      '2d': '2 days ago',
      '5d': '5 days ago',
      '1w': '1 week ago',
      '2w': '2 weeks ago',
      '3w': '3 weeks ago',
      '1mo': '1 month ago'
    };
    return timeMap[timestamp] || timestamp;
  };

  // Format job posting date
  const formatJobDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 14) return '1 week ago';
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  // Format experience date to show only year
  const formatExperienceDate = (dateStr: string | null | undefined, isEndDate: boolean = false): string => {
    if (!dateStr) {
      // If it's an end date and missing/null, show "Present"
      if (isEndDate) return 'Present';
      return 'N/A';
    }
    
    // Check if it's "Present" or similar
    if (typeof dateStr === 'string' && 
        (dateStr.toLowerCase() === 'present' || 
         dateStr.toLowerCase() === 'current' || 
         dateStr.toLowerCase() === 'now')) {
      return 'Present';
    }
    
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        // If it's already a year string, return as is
        if (/^\d{4}$/.test(dateStr)) {
          return dateStr;
        }
        return 'N/A';
      }
      return date.getFullYear().toString();
    } catch {
      // If it's already a year string, return as is
      if (/^\d{4}$/.test(dateStr)) {
        return dateStr;
      }
      return 'N/A';
    }
  };

  if (!userData && !loading && !error) return null;

  const renderPost = (post: Post, index: number) => {
    const isLiked = likedPosts.has(post.id) || post.isLiked;
    
    return (
      <Card key={post.id} sx={{ 
        mb: 3, 
        borderRadius: 3,
        border: '1px solid #e0e0e0',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        '&:hover': {
          boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
        },
        transition: 'box-shadow 0.2s ease',
        cursor: 'pointer'
      }}
      onClick={() => handleCommentPost(post.id)}
      >
        <Box sx={{ p: 3 }}>
          {/* Post Header */}
          <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
            <Avatar
              src={userData!.avatar}
              sx={{ 
                width: 48, 
                height: 48, 
                bgcolor: '#4c064c', 
                color: '#fff', 
                mr: 2,
                border: '2px solid #fff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
            >
              {userData!.name[0]}
            </Avatar>
            
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>
                    {userData!.name}
                  </Typography>
                  <Typography sx={{ color: '#666', fontSize: '0.875rem' }}>
                    {formatTimestamp(post.timestamp)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
          
          {/* Post Content */}
          <Typography sx={{ 
            mb: 2, 
            lineHeight: 1.6,
            fontSize: '0.95rem',
            color: '#333'
          }}>
            {post.content}
          </Typography>
          
          {/* Links with Preview */}
          {post.links && post.links.map((link, linkIndex) => (
            <Box
              key={linkIndex}
              sx={{
                border: '1px solid #e0e0e0',
                borderRadius: 2,
                p: 2,
                mb: 2,
                bgcolor: '#fafafa',
                '&:hover': {
                  bgcolor: '#f5f5f5'
                }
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
                    fontSize: '2rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: '#bbdefb',
                      transform: 'scale(1.02)'
                    }
                  }}
                >
                  📸
                </Box>
              ))}
            </Box>
          )}
          
          {/* Engagement Bar */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'flex-start',
            pt: 2,
            borderTop: '1px solid #f0f0f0',
            gap: 2
          }}>
            <Button
              startIcon={isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              onClick={(e) => {
                e.stopPropagation();
                handleLikePost(post.id);
              }}
              size="small"
              sx={{
                color: isLiked ? '#e91e63' : '#666',
                textTransform: 'none',
                fontWeight: 500,
                minWidth: 'auto',
                px: 1,
                '&:hover': {
                  bgcolor: isLiked ? 'rgba(233, 30, 99, 0.1)' : 'rgba(0,0,0,0.05)'
                }
              }}
            >
              {post.likes + (likedPosts.has(post.id) && !post.isLiked ? 1 : likedPosts.has(post.id) === false && post.isLiked ? -1 : 0)}
            </Button>
            
            <Button
              startIcon={<ChatBubbleOutlineIcon />}
              onClick={(e) => {
                e.stopPropagation();
                handleCommentPost(post.id);
              }}
              size="small"
              sx={{
                color: '#666',
                textTransform: 'none',
                fontWeight: 500,
                minWidth: 'auto',
                px: 1,
                '&:hover': {
                  bgcolor: 'rgba(0,0,0,0.05)'
                }
              }}
            >
              {post.comments}
            </Button>
            
            <Button
              startIcon={<ShareIcon />}
              onClick={(e) => {
                e.stopPropagation();
                handleSharePost(post.id);
              }}
              size="small"
              sx={{
                color: '#666',
                textTransform: 'none',
                fontWeight: 500,
                minWidth: 'auto',
                px: 1,
                '&:hover': {
                  bgcolor: 'rgba(0,0,0,0.05)'
                }
              }}
            >
              {post.shares}
            </Button>
          </Box>
        </Box>
      </Card>
    );
  };

  const renderJobPosting = (job: JobPosting, index: number) => {
    const isOpen = job.status === 'OPEN';
    
    return (
      <Card key={job.id} sx={{ 
        mb: 3, 
        borderRadius: 3,
        border: '1px solid #e0e0e0',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        '&:hover': {
          boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
        },
        transition: 'box-shadow 0.2s ease',
        opacity: isOpen ? 1 : 0.8
      }}>
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 3 }}>
            {/* Company Logo Placeholder */}
            <Box sx={{
              width: 80,
              height: 80,
              bgcolor: '#f5f5f5',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px dashed #ddd',
              color: '#999',
              fontSize: '2rem',
              flexShrink: 0,
              cursor: 'pointer'
            }}
            onClick={() => handleJobCardClick(job.id)}
            >
              🏢
            </Box>
            
            {/* Job Details */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Header with Status */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box sx={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
                     onClick={() => handleJobCardClick(job.id)}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5, color: '#333' }}>
                    {job.companyName}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#555' }}>
                    {job.position}
                  </Typography>
                </Box>
                
                <Chip 
                  label={job.status}
                  size="medium"
                  sx={{ 
                    bgcolor: isOpen ? '#e8f5e8' : '#ffeaea',
                    color: isOpen ? '#2e7d32' : '#d32f2f',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    px: 2,
                    py: 1,
                    height: 36
                  }}
                />
              </Box>
              
              {/* Job Info Row */}
              <Box sx={{ display: 'flex', gap: 4, mb: 2, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <AccessTimeIcon sx={{ fontSize: 18, color: '#666' }} />
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
                    {job.yearsOfExperience} years
                  </Typography>
                </Box>
                
                {job.location && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <LocationOnIcon sx={{ fontSize: 18, color: '#666' }} />
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      {job.location}
                    </Typography>
                  </Box>
                )}
                
                {job.jobType && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <WorkIcon sx={{ fontSize: 18, color: '#666' }} />
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      {job.jobType}
                    </Typography>
                  </Box>
                )}
              </Box>
              
              {/* Description */}
              <Box sx={{ mb: 3, cursor: 'pointer' }}
                   onClick={() => handleJobCardClick(job.id)}>
                <Typography variant="body2" sx={{ 
                  color: '#666',
                  lineHeight: 1.6,
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {job.description}
                </Typography>
              </Box>
              
              {/* Footer with Date */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <Typography variant="caption" sx={{ color: '#999', fontSize: '0.75rem' }}>
                  Posted {formatJobDate(job.postedDate)}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Card>
    );
  };

  return (
    <>
      {/* Comment Modal */}
      <CommentModal
        open={commentModalOpen}
        onClose={() => setCommentModalOpen(false)}
        post={selectedPost}
        onLikePost={(postId: string, isLiked: boolean) => {
          // Update the likedPosts set
          setLikedPosts(prev => {
            const newLiked = new Set(prev);
            if (isLiked) {
              newLiked.add(postId);
            } else {
              newLiked.delete(postId);
            }
            return newLiked;
          });
          
          // Update the user data state
          setUserData(prevUser => {
            if (!prevUser) return prevUser;
            
            return {
              ...prevUser,
              posts: prevUser.posts?.map(post => {
                if (post.id === postId) {
                  return {
                    ...post,
                    likes: isLiked ? post.likes + 1 : post.likes - 1,
                    isLiked: isLiked
                  };
                }
                return post;
              }) || []
            };
          });
        }}
      />
      
      <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogContent sx={{ p: 0, m: 0, borderRadius: 0, maxHeight: '90vh', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #eee' }}>
          <Typography variant="h5" sx={{ fontWeight: 700, pl: 4, pt: 2, pb: 1 }}>Profile</Typography>
          <IconButton onClick={onClose} size="large">
            <CloseIcon fontSize="inherit" />
          </IconButton>
        </Box>
        
        {/* Loading State */}
        {loading && (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: 'calc(90vh - 64px)',
            bgcolor: 'background.paper'
          }}>
            <LoadingOverlay message="Loading Profile..." />
          </Box>
        )}
        
        {/* Error State */}
        {error && !loading && (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: 'calc(90vh - 64px)',
            bgcolor: 'background.paper'
          }}>
            <ErrorOverlay 
              message={error}
              illustration={
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    bgcolor: '#ffebee',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <span style={{ fontSize: 40, color: '#d32f2f' }}>👤</span>
                </Box>
              }
            />
          </Box>
        )}
        
        {/* Content State */}
        {!loading && !error && userData && (
          <>
            {/* Main content and social links side by side */}
            <Box sx={{
                marginLeft: '0px',
                marginTop: '0px',
              flex: 1,
              display: 'flex',
              flexDirection: 'row',
              p: 0,
              minHeight: 0,
              alignItems: 'flex-start',
                bgcolor: 'background.paper',
                maxHeight: 'calc(90vh - 64px)',
            }}>
              {/* Left: All profile content with full-height right border */}
              <Box sx={{
                width: 700,
                minWidth: 500,
                minHeight: 600,
                p: 0,
                alignItems: 'flex-start',
                borderRight: '2px solid #bdbdbd',
                ml: 2,
                mr: -3,
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                position: 'relative',
                  bgcolor: 'background.paper',
                  overflow: 'auto',
                }}>
                <Box sx={{ pt: 0 }}>
                  <Divider sx={{ my: -1, mx: 0 }} />
                  {/* Avatar + Info */}
                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', px: 4, pt: 4, pb: 0 }}>
                    <Avatar src={userData!.avatar} sx={{ width: 120, height: 120, fontSize: 60, bgcolor: '#4c064c', color: '#fff', mr: 3, borderRadius: 2 }}>
                      {userData!.name[0]}
                    </Avatar>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', ml: 3 }}>
                      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>{userData!.name}</Typography>
                      <Typography sx={{ fontWeight: 500, color: '#666', mb: 0.5 }}>{userData!.headline}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', color: '#666', fontSize: 15, mb: 2 }}>
                        <LocationOnIcon sx={{ fontSize: 20, mr: 0.5 }} />
                        <span>{userData!.location}</span>
                      </Box>
                      <Button variant="outlined" size="medium" sx={{ borderColor: '#8e24aa', color: '#8e24aa', fontWeight: 600, textTransform: 'none' }}>
                        Send DM
                      </Button>
                    </Box>
                  </Box>
            {/* Tabs directly below header, spanning both columns */}
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 0, mt: 3, px: 4 }}>
              <Tab label="About" sx={{ px: 6 }} />
              <Tab label="Posts" sx={{ px: 13 }} />
              <Tab label="Job Postings" sx={{ px: 10 }} />
            </Tabs>
            {/* Dashed Divider below tabs */}
            <Divider sx={{ borderStyle: 'dashed', borderColor: '#bbb', my: 0, mx: 4, mb: 2 }} />
            {tab === 0 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', px: 4, maxWidth: 700, width: '100%', position: 'relative', flex: 1 }}>
                {/* Experience */}
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, position: 'relative' }}>Experience</Typography>
                  {(userData.experience || []).map((exp, idx) => (
                  <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', mb: 4, width: '100%', position: 'relative' }}>
                    <BusinessIcon sx={{ color: '#4c064c', fontSize: 28, mr: 2, ml: 2 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 700 }}>{exp.company}</Typography>
                      <Typography sx={{ fontWeight: 500, color: '#888', mb: 0.5 }}>{exp.position}</Typography>
                    </Box>
                    <Typography sx={{ color: '#888', minWidth: 120, textAlign: 'right', fontWeight: 500, ml: 'auto', mr: 6 }}>
                      {exp.from} - {exp.to}
                    </Typography>
                  </Box>
                ))}
                {/* Education */}
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, mt: 3, position: 'relative' }}>Education</Typography>
                  {(userData.education || []).map((edu, idx) => (
                  <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', mb: 4, width: '100%', position: 'relative' }}>
                    <SchoolIcon sx={{ color: '#4c064c', fontSize: 28, mr: 2, ml: 2 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 700 }}>{edu.college}</Typography>
                      <Typography sx={{ fontWeight: 500, color: '#888', mb: 0.5 }}>{edu.degree} ({edu.specialization})</Typography>
                    </Box>
                    <Typography sx={{ color: '#888', minWidth: 120, textAlign: 'right', fontWeight: 500, ml: 'auto', mr: 6 }}>
                      {edu.from} - {edu.to}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
            {tab === 1 && (
              <Box sx={{ px: 4, py: 2, maxWidth: 700, width: '100%' }}>
                {/* Posts Header */}
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  mb: 3,
                  pb: 2,
                  borderBottom: '1px solid #f0f0f0'
                }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                      Recent Posts
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      {userData.posts?.length || 0} posts • {userData.posts?.reduce((sum, post) => sum + post.likes, 0) || 0} total likes
                    </Typography>
                  </Box>
                </Box>

                {/* Posts List */}
                {userData.posts && userData.posts.length > 0 ? (
                  <Box sx={{ '& > *:last-child': { mb: 0 } }}>
                    {userData.posts.map((post, index) => renderPost(post, index))}
                  </Box>
                ) : (
                  <Box sx={{ 
                    textAlign: 'center', 
                    py: 8,
                    bgcolor: '#fafafa',
                    borderRadius: 3,
                    border: '2px dashed #e0e0e0'
                  }}>
                    <Typography variant="h6" sx={{ color: '#999', mb: 1, fontSize: '3rem' }}>
                      📝
                    </Typography>
                    <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
                      No posts yet
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#888' }}>
                      This user hasn't shared any posts yet
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
            {tab === 2 && (
              <Box sx={{ px: 4, py: 2, maxWidth: 700, width: '100%' }}>
                {/* Job Postings Header */}
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  mb: 3,
                  pb: 2,
                  borderBottom: '1px solid #f0f0f0'
                }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                      Job Postings
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      {userData.jobPostings?.length || 0} postings • {userData.jobPostings?.filter(job => job.status === 'OPEN').length || 0} open positions
                    </Typography>
                  </Box>
                </Box>

                {/* Job Postings List */}
                {userData.jobPostings && userData.jobPostings.length > 0 ? (
                  <Box sx={{ '& > *:last-child': { mb: 0 } }}>
                    {userData.jobPostings.map((job, index) => renderJobPosting(job, index))}
                  </Box>
                ) : (
                  <Box sx={{ 
                    textAlign: 'center', 
                    py: 8,
                    bgcolor: '#fafafa',
                    borderRadius: 3,
                    border: '2px dashed #e0e0e0'
                  }}>
                    <Typography variant="h6" sx={{ color: '#999', mb: 1, fontSize: '3rem' }}>
                      💼
                    </Typography>
                    <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
                      No job postings yet
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#888' }}>
                      This user hasn't posted any job opportunities yet
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Box>
        {/* Right: Social Links only */}
          <Box sx={{ flex: 1, minWidth: 250, pl: 6, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', height: '100%', bgcolor: 'background.paper' }}>
          <Typography variant="h6" sx={{ fontWeight: 1000, mb: 2 }}>Social Links</Typography>
            {[{ icon: <LinkedInIcon sx={{ color: '#0077b5', mr: 1 }} />, name: 'LINKEDIN', handle: userData.social?.linkedin },
              { icon: <TwitterIcon sx={{ color: '#1da1f2', mr: 1 }} />, name: 'TWITTER', handle: userData.social?.twitter },
              { icon: <EmailIcon sx={{ color: '#ea4335', mr: 1 }} />, name: 'EMAIL', handle: userData.social?.email }].map((item, idx) => (
            <Box key={idx} sx={{ display: 'flex', alignItems: 'center', mb: idx === 0 ? 2 : 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 110 }}>
                {item.icon}
                <Typography sx={{ fontWeight: 600, ml: 1, fontFamily: 'monospace', letterSpacing: 1 }}>{item.name}</Typography>
              </Box>
              <Box sx={{ flex: 1 }} />
              <Typography sx={{ fontWeight: 400, mr: 4, color: '#222', textAlign: 'right' }}>
                  @{item.handle || 'N/A'}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
          </>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
} 