"use client";

import React, { useState, useEffect } from 'react';
import { Box, Typography, Avatar, TextField, IconButton, Button, Divider, Tabs, Tab, Dialog, DialogContent, Autocomplete, CircularProgress, Link, Card, Chip } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import TwitterIcon from '@mui/icons-material/Twitter';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CloseIcon from '@mui/icons-material/Close';
import BusinessIcon from '@mui/icons-material/Business';
import SchoolIcon from '@mui/icons-material/School';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import WorkIcon from '@mui/icons-material/Work';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import DeleteIcon from '@mui/icons-material/Delete';
import { useUser } from '../../contexts/UserContext';
import CommentModal from './CommentModal';
import LocationSearch from '../UI/LocationSearch';
import LoadingOverlay from '../UI/LoadingOverlay';
import ErrorOverlay from '../UI/ErrorOverlay';
import { getAuthToken } from '@/services/auth';
import { useToast } from '@/components/UI/Toast';
import { getBackendUrl, API_CONFIG } from '@/config/api';
import { getUserBlogs, toggleFeedLike } from '@/services/feeds';
import { Blog } from '@/features/Blogs/BlogTypes';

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

interface ExperienceItem {
  id?: number;
  company: string;
  position: string;
  from: string;
  to: string;
}

interface EducationItem {
  id?: number;
  college: string;
  degree: string;
  specialization: string;
  from: string;
  to: string;
}

interface UserProfile {
  name: string;
  avatar: string;
  headline: string;
  location: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  social: {
    linkedin: string;
    twitter: string;
    email: string;
  };
  posts?: Post[];
  jobPostings?: JobPosting[];
}

// Utility function to generate headline from experience
const generateHeadline = (experience: ExperienceItem[]): string => {
  if (experience.length === 0) {
    return 'No headline available';
  }
  
  const currentJob = experience.find(exp => 
    exp.to && (exp.to.toLowerCase() === 'present' || exp.to.toLowerCase() === 'current')
  ) || experience[0];
  
  return `${currentJob.position} at ${currentJob.company}`;
};

const initialUser: UserProfile = {
  name: '',
  avatar: '',
  headline: '',
  location: '',
  experience: [] as ExperienceItem[],
  education: [] as EducationItem[],
  social: {
    linkedin: '',
    twitter: '',
    email: '',
  },
  posts: [
    {
      id: '1',
      content: 'Exciting news! Just launched our new AI-powered analytics dashboard. The team has been working incredibly hard on this, and I\'m proud of what we\'ve accomplished. Looking forward to seeing how our users engage with these new features.',
      channel: 'product-updates',
      timestamp: '2d',
      images: [],
      likes: 47,
      comments: 12,
      shares: 8,
      isLiked: false,
      type: 'text' as const
    },
    {
      id: '2',
      content: 'Great discussion at the tech conference today about the future of machine learning in enterprise software. The insights on ethical AI implementation were particularly valuable.',
      channel: 'conferences',
      timestamp: '5d',
      images: ['/placeholder-image-1.jpg', '/placeholder-image-2.jpg'],
      likes: 23,
      comments: 7,
      shares: 4,
      isLiked: true,
      type: 'image' as const
    },
    {
      id: '3',
      content: 'Reflecting on our Q4 achievements and setting ambitious goals for 2024. Team collaboration has never been stronger, and innovation is at the heart of everything we do.',
      channel: 'leadership',
      timestamp: '1w',
      links: ['https://www.demandyourcareers.com/2024-roadmap'],
      likes: 34,
      comments: 15,
      shares: 6,
      isLiked: false,
      type: 'link' as const
    },
    {
      id: '4',
      content: 'Honored to be speaking at the Women in Tech Summit next month. Will be sharing insights on building inclusive engineering teams and fostering innovation through diversity.',
      channel: 'speaking-engagements',
      timestamp: '2w',
      images: ['/placeholder-image-3.jpg'],
      likes: 56,
      comments: 19,
      shares: 11,
      isLiked: true,
      type: 'image' as const
    },
    {
      id: '5',
      content: 'Just wrapped up an amazing team retreat! Nothing beats face-to-face collaboration and those creative brainstorming sessions. Ready to tackle the upcoming challenges together! 💪',
      channel: 'team-updates',
      timestamp: '3w',
      images: ['/placeholder-team-1.jpg', '/placeholder-team-2.jpg', '/placeholder-team-3.jpg'],
      likes: 89,
      comments: 28,
      shares: 14,
      isLiked: true,
      type: 'image' as const
    },
    {
      id: '6',
      content: 'Sharing some thoughts on the evolution of remote work culture and how we can maintain human connections in distributed teams. What strategies have worked best for your teams?',
      channel: 'thought-leadership',
      timestamp: '1mo',
      likes: 67,
      comments: 33,
      shares: 19,
      isLiked: false,
      type: 'text' as const
    }
  ],
  jobPostings: [
    {
      id: 'job-1',
      companyName: 'TechCorp Solutions',
      position: 'Senior Frontend Developer',
      yearsOfExperience: '3-5',
      link: 'https://techcorp.com/careers/frontend-dev',
      description: 'We are looking for a passionate Senior Frontend Developer to join our dynamic team. You will be responsible for developing user-facing features using React, TypeScript, and modern web technologies. The ideal candidate should have experience with responsive design, state management, and API integration.',
      status: 'OPEN' as const,
      postedDate: '2024-04-15',
      location: 'San Francisco, CA',
      jobType: 'Hybrid' as const,
      companyLogo: '/company-logo-1.png'
    },
    {
      id: 'job-2',
      companyName: 'InnovateLabs',
      position: 'Product Manager',
      yearsOfExperience: '4-7',
      link: 'https://innovatelabs.io/jobs/product-manager',
      description: 'Join our product team to drive the vision and strategy for our next-generation SaaS platform. You will work closely with engineering, design, and business stakeholders to define product requirements and roadmaps. Experience with agile methodologies and data-driven decision making is essential.',
      status: 'OPEN' as const,
      postedDate: '2024-04-12',
      location: 'Remote',
      jobType: 'Remote' as const,
      companyLogo: '/company-logo-2.png'
    },
    {
      id: 'job-3',
      companyName: 'DataFlow Analytics',
      position: 'Machine Learning Engineer',
      yearsOfExperience: '2-4',
      link: 'https://dataflow.ai/careers/ml-engineer',
      description: 'We are seeking a talented Machine Learning Engineer to develop and deploy ML models at scale. You will work on cutting-edge projects involving natural language processing, computer vision, and predictive analytics. Strong background in Python, TensorFlow, and cloud platforms required.',
      status: 'CLOSED' as const,
      postedDate: '2024-04-08',
      location: 'New York, NY',
      jobType: 'Onsite' as const,
      companyLogo: '/company-logo-3.png'
    },
    {
      id: 'job-4',
      companyName: 'StartupX',
      position: 'Full Stack Developer Intern',
      yearsOfExperience: '0-1',
      link: 'https://startupx.com/internships/fullstack',
      description: 'Perfect opportunity for students and new graduates to gain hands-on experience in full-stack development. You will work on real projects using Node.js, React, and MongoDB while learning best practices in software development and agile methodologies.',
      status: 'OPEN' as const,
      postedDate: '2024-04-10',
      location: 'Austin, TX',
      jobType: 'Hybrid' as const,
      companyLogo: '/company-logo-4.png'
    },
    {
      id: 'job-5',
      companyName: 'CloudTech Enterprise',
      position: 'DevOps Engineer',
      yearsOfExperience: '5-8',
      link: 'https://cloudtech.com/openings/devops',
      description: 'Lead our infrastructure automation initiatives and help scale our cloud-native applications. You will design and implement CI/CD pipelines, manage Kubernetes clusters, and ensure high availability of our services. Experience with AWS, Docker, and Terraform is highly valued.',
      status: 'CLOSED' as const,
      postedDate: '2024-04-05',
      location: 'Seattle, WA',
      jobType: 'Remote' as const,
      companyLogo: '/company-logo-5.png'
    }
  ]
};

export default function EditableProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user: userContext } = useUser();
  const { showToast } = useToast();
  
  // API states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiUserData, setApiUserData] = useState<any>(null);
  
  // Blogs states
  const [userBlogs, setUserBlogs] = useState<Blog[]>([]);
  const [isLoadingBlogs, setIsLoadingBlogs] = useState(false);
  const [blogsError, setBlogsError] = useState<string | null>(null);
  
  // Map new API response to local state format
  const mapNewApiResponseToUserProfile = (apiData: any): UserProfile => {
    if (!apiData) return initialUser;
    
    // Helper function to convert ISO date to year
    const getYearFromDate = (dateString: string | null): string => {
      if (!dateString) return 'N/A';
      try {
        return new Date(dateString).getFullYear().toString();
      } catch {
        return 'N/A';
      }
    };
    
    // Map professional experience
    const mappedExperience = apiData.professionalExperience?.map((job: any) => ({
      id: job.id,
      company: job.company || 'Company not specified',
      position: job.position || 'Position not specified',
      from: getYearFromDate(job.startDate),
      to: job.endDate ? getYearFromDate(job.endDate) : 'Present'
    })) || [];
    
    // Map education
    const mappedEducation = apiData.education?.map((edu: any) => ({
      id: edu.id,
      college: edu.institution || 'Institution not specified',
      degree: edu.course || 'Degree not specified',
      specialization: edu.fieldOfStudy || 'Field not specified',
      from: getYearFromDate(edu.startDate),
      to: getYearFromDate(edu.endDate)
    })) || [];
    
    return {
      name: `${apiData.firstName || ''} ${apiData.middleName || ''} ${apiData.lastName || ''}`.trim() || 'User',
      avatar: apiData.photoUrl || '/default-avatar.png',
      headline: apiData.headline || (mappedExperience.length > 0 ? generateHeadline(mappedExperience) : 'No headline available'),
      location: apiData.location ? `${apiData.location.city}, ${apiData.location.state}, ${apiData.location.country}` : 'Location not specified',
      experience: mappedExperience,
      education: mappedEducation,
      social: {
        linkedin: apiData.socialMediaLinks?.LinkedIn || '',
        twitter: apiData.socialMediaLinks?.x || '',
        email: apiData.socialMediaLinks?.email || '',
      },
      posts: initialUser.posts, // Keep mock data for posts tab
      jobPostings: initialUser.jobPostings // Keep mock data for job postings tab
    };
  };

  // Map old API response to local state format (keeping for backward compatibility)
  const mapApiResponseToUserProfile = (apiData: any): UserProfile => {
    if (!apiData) return initialUser;
    
    const profile = apiData.profile || {};
    const location = profile.location;
    
    // Helper function to convert ISO date to year
    const getYearFromDate = (dateString: string | null): string => {
      if (!dateString) return 'N/A';
      try {
        return new Date(dateString).getFullYear().toString();
      } catch {
        return 'N/A';
      }
    };
    
    // Map professional experience
    const mappedExperience = profile.professional?.map((job: any) => ({
      company: job.company || 'Company not specified',
      position: job.position || 'Position not specified',
      from: getYearFromDate(job.startDate),
      to: job.endDate ? getYearFromDate(job.endDate) : 'Present'
    })) || [];
    
    // Map education (handle both collegeEducation and education arrays)
    const mappedEducation = [];
    
    // Add collegeEducation if present
    if (profile.collegeEducation) {
      mappedEducation.push({
        college: profile.collegeEducation.institution || 'Institution not specified',
        degree: profile.collegeEducation.course || 'Degree not specified',
        specialization: profile.collegeEducation.fieldOfStudy || 'Field not specified',
        from: profile.collegeEducation.startYear?.toString() || 'N/A',
        to: profile.collegeEducation.endYear?.toString() || 'N/A'
      });
    }
    
    // Add any additional education items
    if (profile.education && Array.isArray(profile.education)) {
      profile.education.forEach((edu: any) => {
        mappedEducation.push({
          college: edu.institution || 'Institution not specified',
          degree: edu.degree || 'Degree not specified',
          specialization: edu.fieldOfStudy || 'Field not specified',
          from: edu.startYear?.toString() || 'N/A',
          to: edu.endYear?.toString() || 'N/A'
        });
      });
    }
    
    return {
      name: `${profile.firstName || ''} ${profile.middleName || ''} ${profile.lastName || ''}`.trim() || apiData.email.split('@')[0],
      avatar: profile.photoUrl || '/default-avatar.png',
      headline: mappedExperience.length > 0 ? generateHeadline(mappedExperience) : 'No headline available',
      location: location ? `${location.city}, ${location.state}, ${location.country}` : 'Location not specified',
      experience: mappedExperience,
      education: mappedEducation,
      social: {
        linkedin: profile.socialLinks?.linkedin || '',
        twitter: profile.socialLinks?.twitter || '',
        email: apiData.email || '',
      },
      posts: initialUser.posts, // Keep mock data for posts tab
      jobPostings: initialUser.jobPostings // Keep mock data for job postings tab
    };
  };

  const [userProfile, setUserProfile] = useState<UserProfile>(initialUser);
  const [isEditing, setIsEditing] = useState(false);
  const [headline, setHeadline] = useState('');
  const [location, setLocation] = useState('');
  const [tab, setTab] = useState(0);
  
  // Handle tab change
  const handleTabChange = (newTab: number) => {
    setTab(newTab);
    if (newTab === 1 && userBlogs.length === 0 && !isLoadingBlogs) {
      // Fetch blogs when posts tab is clicked for the first time
      fetchUserBlogs();
    }
  };
  
  // Social media states
  const [linkedin, setLinkedin] = useState('');
  const [twitter, setTwitter] = useState('');
  const [email, setEmail] = useState('');
  
  // Posts interaction states
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  
  // Comment modal state
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  

  
  // Post new job modal states
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [newJobData, setNewJobData] = useState<Partial<JobPosting>>({
    companyName: '',
    position: '',
    yearsOfExperience: '',
    link: '',
    description: '',
    location: '',
    jobType: 'Remote'
  });
  
  // Draft states for editing
  const [drafts, setDrafts] = useState<{
    headline: string;
    location: string;
    experience: ExperienceItem[];
    education: EducationItem[];
    linkedin: string;
    twitter: string;
    email: string;
  }>({
    headline: '',
    location: '',
    experience: [],
    education: [],
    linkedin: '',
    twitter: '',
    email: '',
  });

  // Track if modifications have been made
  const [hasModifications, setHasModifications] = useState(false);

  // Check if modifications have been made
  const checkForModifications = () => {
    const currentProfile = userProfile;
    const currentDrafts = drafts;
    
    // Check if any field has been modified
    const locationChanged = currentProfile.location !== currentDrafts.location;
    const linkedinChanged = currentProfile.social.linkedin !== currentDrafts.linkedin;
    const twitterChanged = currentProfile.social.twitter !== currentDrafts.twitter;
    const emailChanged = currentProfile.social.email !== currentDrafts.email;
    
    // Check experience changes
    const experienceChanged = JSON.stringify(currentProfile.experience) !== JSON.stringify(currentDrafts.experience);
    
    // Check education changes
    const educationChanged = JSON.stringify(currentProfile.education) !== JSON.stringify(currentDrafts.education);
    
    const hasChanges = locationChanged || linkedinChanged || twitterChanged || emailChanged || experienceChanged || educationChanged;
    setHasModifications(hasChanges);
  };

  // Update modifications check whenever drafts change
  useEffect(() => {
    if (isEditing) {
      checkForModifications();
    }
  }, [drafts, userProfile, isEditing]);

  // Fetch user data when modal opens
  const fetchUserData = async () => {
    if (!open) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const authToken = getAuthToken();
      if (!authToken) {
        window.location.href = '/login';
        return;
      }
      
      // Call the new endpoint directly
      const response = await fetch(getBackendUrl(API_CONFIG.ENDPOINTS.AUTH.CURRENT_USER_DATA), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (response.status === 401) {
        window.location.href = '/login';
        return;
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }
      
      const result = await response.json();
      
      // Check for logout codes: 3001, 2001, or 2000
      if (result.code === 3001 || result.code === 2001 || result.code === 2000) {
        // Logout immediately
        window.location.href = '/login';
        return;
      }
      
      if (result.success && result.code === 1000) {
        const mappedUserProfile = mapNewApiResponseToUserProfile(result);
        setUserProfile(mappedUserProfile);
        
        // Update all related states
        setHeadline(mappedUserProfile.headline);
        setLocation(mappedUserProfile.location);
        setLinkedin(mappedUserProfile.social.linkedin);
        setTwitter(mappedUserProfile.social.twitter);
        setEmail(mappedUserProfile.social.email);
        
        // Update drafts
        setDrafts({
          headline: mappedUserProfile.headline,
          location: mappedUserProfile.location,
          experience: [...mappedUserProfile.experience],
          education: [...mappedUserProfile.education],
          linkedin: mappedUserProfile.social.linkedin,
          twitter: mappedUserProfile.social.twitter,
          email: mappedUserProfile.social.email,
        });
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      showToast('Failed to load profile data. Please try again.', 'error');
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  // Map Blog to Post interface
  const mapBlogToPost = (blog: Blog): Post => {
    return {
      id: blog.feedId.toString(),
      content: blog.content,
      channel: 'user-blog',
      timestamp: formatBlogTimestamp(blog.dateTimePosted),
      images: blog.media ? [blog.media] : [],
      links: [],
      likes: blog.heartCount,
      comments: blog.commentCount,
      shares: 0, // Not available in Blog interface
      isLiked: blog.isLiked,
      type: blog.media ? 'image' : 'text',
      tags: [],
      author: userProfile.name,
      authorAvatar: userProfile.avatar
    };
  };

  // Format blog timestamp to relative time
  const formatBlogTimestamp = (dateTimePosted: string): string => {
    const now = new Date();
    const posted = new Date(dateTimePosted);
    const diffTime = now.getTime() - posted.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1d';
    if (diffDays < 7) return `${diffDays}d`;
    if (diffDays < 14) return '1w';
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)}w`;
    return `${Math.ceil(diffDays / 30)}mo`;
  };

  // Fetch user blogs
  const fetchUserBlogs = async () => {
    if (!userContext?._id) return;
    
    setIsLoadingBlogs(true);
    setBlogsError(null);
    
    try {
      const userId = parseInt(userContext._id);
      const response = await getUserBlogs({ userId, page: 0, size: 50 });
      setUserBlogs(response.feeds);
    } catch (error: any) {
      console.error('Error fetching user blogs:', error);
      setBlogsError(error.message || 'Failed to load blogs');
      showToast('Failed to load blogs. Please try again.', 'error');
    } finally {
      setIsLoadingBlogs(false);
    }
  };

  // Fetch data when modal opens
  useEffect(() => {
    if (open) {
      fetchUserData();
    }
  }, [open]);

  // Reset edit state when modal is closed
  useEffect(() => {
    if (!open) {
      setIsEditing(false);
      // Reset drafts to current user data when modal closes
      setDrafts({
        headline: userProfile.headline,
        location: userProfile.location,
        experience: [...userProfile.experience],
        education: [...userProfile.education],
        linkedin: userProfile.social.linkedin,
        twitter: userProfile.social.twitter,
        email: userProfile.social.email,
      });
    }
  }, [open, userProfile]);

  // Update headline when experience changes
  useEffect(() => {
    if (userProfile.experience.length > 0) {
      const newHeadline = generateHeadline(userProfile.experience);
      setUserProfile(prev => ({ ...prev, headline: newHeadline }));
      setDrafts(prev => ({ ...prev, headline: newHeadline }));
    }
  }, [userProfile.experience]);

  const handleEdit = () => {
    setIsEditing(true);
    setHasModifications(false);
    // Reset drafts to current user data
    setDrafts({
      headline: userProfile.headline,
      location: userProfile.location,
      experience: [...userProfile.experience],
      education: [...userProfile.education],
      linkedin: userProfile.social.linkedin,
      twitter: userProfile.social.twitter,
      email: userProfile.social.email,
    });
  };

  const handleSave = async () => {
    if (!hasModifications) return;
    
    setIsLoading(true);
    
    try {
      const authToken = getAuthToken();
      if (!authToken) {
        window.location.href = '/login';
        return;
      }

      // Parse location string into city, state, country
      const locationParts = drafts.location.split(',').map(part => part.trim());
      const location = locationParts.length >= 3 ? {
        city: locationParts[0],
        state: locationParts[1],
        country: locationParts[2]
      } : null;

      // Prepare education data
      const educationData = drafts.education.map(edu => ({
        id: edu.id || null,
        institution: edu.college,
        course: edu.degree,
        fieldOfStudy: edu.specialization,
        startYear: parseInt(edu.from) || null,
        endYear: parseInt(edu.to) || null
      }));

      // Prepare professional experience data
      const experienceData = drafts.experience.map(exp => ({
        id: exp.id || null,
        company: exp.company,
        position: exp.position,
        startDate: exp.from ? `${exp.from}-01-01` : null,
        endDate: exp.to && exp.to !== 'Present' ? `${exp.to}-12-31` : null
      }));

      // Prepare social media links
      const socialMediaLinks = {
        LinkedIn: drafts.linkedin,
        Twitter: drafts.twitter,
        email: drafts.email
      };

      // Build request body
      const requestBody: any = {
        socialMediaLinks
      };

      // Only include fields that have been modified
      if (location) {
        requestBody.location = location;
      }

      if (educationData.length > 0) {
        requestBody.education = educationData;
      }

      if (experienceData.length > 0) {
        requestBody.professionalExperience = experienceData;
      }

      const response = await fetch(getBackendUrl(API_CONFIG.ENDPOINTS.AUTH.EDIT_USER_DATA), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(requestBody)
      });

      if (response.status === 401) {
        window.location.href = '/login';
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to save user data');
      }

      const result = await response.json();

      // Check for logout codes: 3001, 2001, or 2000
      if (result.code === 3001 || result.code === 2001 || result.code === 2000) {
        window.location.href = '/login';
        return;
      }

      if (result.success && result.code === 1000) {
        // Generate headline from updated experience
        const updatedHeadline = generateHeadline(drafts.experience);
        
        // Update local state
        setUserProfile({
          ...userProfile,
          headline: updatedHeadline,
          location: drafts.location,
          experience: drafts.experience,
          education: drafts.education,
          social: {
            linkedin: drafts.linkedin,
            twitter: drafts.twitter,
            email: drafts.email,
          },
        });
        
        setIsEditing(false);
        setHasModifications(false);
        showToast('Profile updated successfully!', 'success');
      } else {
        throw new Error(result.message || 'Failed to save user data');
      }
    } catch (error) {
      console.error('Error saving user data:', error);
      showToast('Failed to save profile data. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setHasModifications(false);
    // Reset drafts to original user data
    setDrafts({
      headline: userProfile.headline,
      location: userProfile.location,
      experience: [...userProfile.experience],
      education: [...userProfile.education],
      linkedin: userProfile.social.linkedin,
      twitter: userProfile.social.twitter,
      email: userProfile.social.email,
    });
  };

  const handleExpAdd = () => {
    setDrafts({
      ...drafts,
      experience: [...drafts.experience, { company: '', position: '', from: '', to: '' }]
    });
  };

  const handleEduAdd = () => {
    setDrafts({
      ...drafts,
      education: [...drafts.education, { college: '', degree: '', specialization: '', from: '', to: '' }]
    });
  };

  const updateExperience = (idx: number, field: string, value: string) => {
    const updated = [...drafts.experience];
    updated[idx] = { ...updated[idx], [field]: value };
    setDrafts({ ...drafts, experience: updated });
  };

  const updateEducation = (idx: number, field: string, value: string) => {
    const updated = [...drafts.education];
    updated[idx] = { ...updated[idx], [field]: value };
    setDrafts({ ...drafts, education: updated });
  };

  const formatDateForPicker = (dateStr: string) => {
    if (!dateStr || dateStr.toLowerCase() === 'present' || dateStr.toLowerCase() === 'current') {
      return null;
    }
    // Try to parse various date formats
    const parsed = dayjs(dateStr);
    return parsed.isValid() ? parsed : null;
  };

  const formatDateForDisplay = (date: any) => {
    if (!date) return '';
    return dayjs(date).format('MMM YYYY');
  };

  // Post interaction handlers
  const handleLikePost = async (postId: string) => {
    try {
      const blogId = parseInt(postId);
      const response = await toggleFeedLike(blogId);
      
      if (response.statusCode === '200') {
        // Update the blog in userBlogs state
        setUserBlogs(prevBlogs => 
          prevBlogs.map(blog => 
            blog.feedId === blogId 
              ? { 
                  ...blog, 
                  isLiked: response.data.isLiked, 
                  heartCount: response.data.totalLikes 
                }
              : blog
          )
        );
        
        // Update likedPosts set for UI consistency
        setLikedPosts(prev => {
          const newLiked = new Set(prev);
          if (response.data.isLiked) {
            newLiked.add(postId);
          } else {
            newLiked.delete(postId);
          }
          return newLiked;
        });
      }
    } catch (error: any) {
      console.error('Error toggling like:', error);
      showToast('Failed to update like. Please try again.', 'error');
    }
  };


  const handleCommentPost = (postId: string) => {
    const blog = userBlogs.find(b => b.feedId.toString() === postId);
    if (blog) {
      const post = mapBlogToPost(blog);
      // Get the current like state
      const currentLikeState = likedPosts.has(postId) || post.isLiked;
      
      const postWithAuthor = {
        ...post,
        author: userProfile.name,
        authorAvatar: userProfile.avatar,
        isLiked: currentLikeState
      };
      setSelectedPost(postWithAuthor);
      setCommentModalOpen(true);
    }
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



  // New job posting handlers
  const handleOpenNewJobModal = () => {
    setShowNewJobModal(true);
  };

  const handleCloseNewJobModal = () => {
    setShowNewJobModal(false);
    setNewJobData({
      companyName: '',
      position: '',
      yearsOfExperience: '',
      link: '',
      description: '',
      location: '',
      jobType: 'Remote'
    });
  };

  const handleCreateNewJob = () => {
    if (newJobData.companyName && newJobData.position && newJobData.yearsOfExperience && newJobData.link) {
      const newJob: JobPosting = {
        id: `job-${Date.now()}`,
        companyName: newJobData.companyName,
        position: newJobData.position,
        yearsOfExperience: newJobData.yearsOfExperience,
        link: newJobData.link,
        description: newJobData.description || '',
        status: 'OPEN',
        postedDate: new Date().toISOString().split('T')[0],
        location: newJobData.location,
        jobType: newJobData.jobType || 'Remote'
      };

      setUserProfile(prevUser => ({
        ...prevUser,
        jobPostings: [newJob, ...(prevUser.jobPostings || [])]
      }));

      handleCloseNewJobModal();
    }
  };

  const handleReadMore = (jobId: string) => {
    // In a real app, this would open a detailed job modal
    console.log('Read more for job:', jobId);
  };

  const handleJobCardClick = (jobId: string) => {
    // Navigate to jobs board page with the specific job
    window.location.href = `/jobs?jobId=${jobId}`;
  };

  const handleToggleJobStatus = (jobId: string, currentStatus: string) => {
    setUserProfile(prevUser => ({
      ...prevUser,
      jobPostings: prevUser.jobPostings?.map(job => 
        job.id === jobId 
          ? { ...job, status: job.status === 'OPEN' ? 'CLOSED' as const : 'OPEN' as const }
          : job
      ) || []
    }));
  };

  const handleDeleteJob = (jobId: string) => {
    setUserProfile(prevUser => ({
      ...prevUser,
      jobPostings: prevUser.jobPostings?.filter(job => job.id !== jobId) || []
    }));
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
              
              {/* Footer with Management Actions and Date */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {/* Job Management Actions */}
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    startIcon={isOpen ? <ToggleOffIcon /> : <ToggleOnIcon />}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleJobStatus(job.id, job.status);
                    }}
                    sx={{
                      borderColor: isOpen ? '#ed6c02' : '#2e7d32',
                      color: isOpen ? '#ed6c02' : '#2e7d32',
                      '&:hover': {
                        bgcolor: isOpen ? 'rgba(237, 108, 2, 0.05)' : 'rgba(46, 125, 50, 0.05)',
                        borderColor: isOpen ? '#e65100' : '#1b5e20'
                      },
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 2,
                      py: 1,
                      minWidth: 'auto'
                    }}
                  >
                    {isOpen ? 'Close' : 'Reopen'}
                  </Button>
                  
                  <Button
                    variant="outlined"
                    startIcon={<DeleteIcon />}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteJob(job.id);
                    }}
                    sx={{
                      borderColor: '#d32f2f',
                      color: '#d32f2f',
                      '&:hover': {
                        bgcolor: 'rgba(211, 47, 47, 0.05)',
                        borderColor: '#c62828'
                      },
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 2,
                      py: 1,
                      minWidth: 'auto'
                    }}
                  >
                    Delete
                  </Button>
                </Box>
                
                <Typography variant="caption" sx={{ color: '#999', fontSize: '0.75rem', ml: 2 }}>
                  Posted {formatJobDate(job.postedDate)}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Card>
    );
  };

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
          src={userProfile.avatar}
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
          {userProfile.name[0]}
        </Avatar>
        
        <Box sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>
                    {userProfile.name}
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
              <Link
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ 
                color: '#1976d2',
                textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '0.9rem',
                '&:hover': {
                  textDecoration: 'underline'
                }
              }}
            >
                🔗 {link}
            </Link>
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
              {post.likes}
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
            
          </Box>
        </Box>
      </Card>
  );
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      {/* Comment Modal */}
       <CommentModal
         open={commentModalOpen}
         onClose={() => setCommentModalOpen(false)}
         post={selectedPost}
         onLikePost={async (postId: string, isLiked: boolean) => {
           try {
             const blogId = parseInt(postId);
             const response = await toggleFeedLike(blogId);
             
             if (response.statusCode === '200') {
               // Update the blog in userBlogs state
               setUserBlogs(prevBlogs => 
                 prevBlogs.map(blog => 
                   blog.feedId === blogId 
                     ? { 
                         ...blog, 
                         isLiked: response.data.isLiked, 
                         heartCount: response.data.totalLikes 
                       }
                     : blog
                 )
               );
               
               // Update likedPosts set for UI consistency
               setLikedPosts(prev => {
                 const newLiked = new Set(prev);
                 if (response.data.isLiked) {
                   newLiked.add(postId);
                 } else {
                   newLiked.delete(postId);
                 }
                 return newLiked;
               });
             }
           } catch (error: any) {
             console.error('Error toggling like:', error);
             showToast('Failed to update like. Please try again.', 'error');
           }
         }}
       />
      
      {/* New Job Posting Modal */}
      <Dialog
        open={showNewJobModal}
        onClose={handleCloseNewJobModal}
        maxWidth="md"
        fullWidth
      >
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#333' }}>
                Job Post
              </Typography>
              <IconButton onClick={handleCloseNewJobModal}>
                <CloseIcon />
              </IconButton>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 3, mb: 3 }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#333' }}>
                  Company *
                </Typography>
                <TextField
                  placeholder="Type to search company..."
                  value={newJobData.companyName}
                  onChange={(e) => setNewJobData({ ...newJobData, companyName: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Box>
              
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#333' }}>
                  Position *
                </Typography>
                <TextField
                  placeholder="Job Title"
                  value={newJobData.position}
                  onChange={(e) => setNewJobData({ ...newJobData, position: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 3, mb: 3 }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#333' }}>
                  Years of Experience *
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    placeholder="From"
                    size="small"
                    sx={{ flex: 1 }}
                    value={newJobData.yearsOfExperience?.split('-')[0] || ''}
                    onChange={(e) => {
                      const to = newJobData.yearsOfExperience?.split('-')[1] || '';
                      setNewJobData({ ...newJobData, yearsOfExperience: `${e.target.value}-${to}` });
                    }}
                  />
                  <Typography sx={{ px: 1 }}>-</Typography>
                  <TextField
                    placeholder="To"
                    size="small"
                    sx={{ flex: 1 }}
                    value={newJobData.yearsOfExperience?.split('-')[1] || ''}
                    onChange={(e) => {
                      const from = newJobData.yearsOfExperience?.split('-')[0] || '';
                      setNewJobData({ ...newJobData, yearsOfExperience: `${from}-${e.target.value}` });
                    }}
                  />
                </Box>
              </Box>
              
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#333' }}>
                  Job Link *
                </Typography>
                <TextField
                  placeholder="Paste job link here"
                  value={newJobData.link}
                  onChange={(e) => setNewJobData({ ...newJobData, link: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 3, mb: 3 }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#333' }}>
                  Mode *
                </Typography>
                <TextField
                  select
                  value={newJobData.jobType || 'Remote'}
                  onChange={(e) => setNewJobData({ ...newJobData, jobType: e.target.value as any })}
                  fullWidth
                  size="small"
                  SelectProps={{ native: true }}
                >
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Onsite">Onsite</option>
                </TextField>
              </Box>
              
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#333' }}>
                  Location *
                </Typography>
                <TextField
                  placeholder="Type to search location..."
                  value={newJobData.location}
                  onChange={(e) => setNewJobData({ ...newJobData, location: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Box>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#333' }}>
                Description
              </Typography>
              <TextField
                placeholder="Describe the job role, requirements, etc."
                value={newJobData.description}
                onChange={(e) => setNewJobData({ ...newJobData, description: e.target.value })}
                multiline
                rows={4}
                fullWidth
              />
            </Box>

            <Box sx={{ mb: 4 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: '#333' }}>
                Attach PDF
              </Typography>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                sx={{
                  borderStyle: 'dashed',
                  borderColor: '#ccc',
                  color: '#666',
                  textTransform: 'none',
                  py: 1.5,
                  '&:hover': {
                    borderColor: '#8e24aa',
                    color: '#8e24aa'
                  }
                }}
              >
                Upload PDF
              </Button>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleCreateNewJob}
                disabled={!newJobData.companyName || !newJobData.position || !newJobData.yearsOfExperience || !newJobData.link}
                sx={{
                  bgcolor: '#8e24aa',
                  '&:hover': { bgcolor: '#7b1fa2' },
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 4,
                  py: 1.5
                }}
              >
                Post
              </Button>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
      >
        <DialogContent sx={{ p: 0, m: 0, borderRadius: 0, maxHeight: '90vh', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', position: 'relative' }}>
          {/* Loading Overlay */}
          {isLoading && (
            <LoadingOverlay 
              size={80} 
              message="Loading Profile" 
              showBackdrop={true}
            />
          )}
          
          {/* Error Overlay */}
          {error && (
            <ErrorOverlay 
              message={error}
              retry={fetchUserData}
            />
          )}
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #eee' }}>
              <Typography variant="h5" sx={{ fontWeight: 700, pl: 4, pt: 2, pb: 1 }}>Profile</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pr: 2 }}>
                {isEditing ? (
                  <>
                    <Button 
                      variant="outlined" 
                      onClick={handleCancel}
                      sx={{ mr: 1 }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      variant="contained" 
                      onClick={handleSave}
                      startIcon={<SaveIcon />}
                      disabled={!hasModifications || isLoading}
                      sx={{ 
                        bgcolor: hasModifications ? '#8e24aa' : '#ccc', 
                        '&:hover': { 
                          bgcolor: hasModifications ? '#7b1fa2' : '#ccc' 
                        },
                        '&:disabled': {
                          bgcolor: '#ccc',
                          color: '#666'
                        }
                      }}
                    >
                      {isLoading ? 'Saving...' : 'Save'}
                    </Button>
                  </>
                ) : (
                  <Button 
                    variant="contained" 
                    onClick={handleEdit}
                    startIcon={<EditIcon />}
                    sx={{ bgcolor: '#8e24aa', '&:hover': { bgcolor: '#7b1fa2' } }}
                  >
                    Edit
                  </Button>
                )}
                <IconButton onClick={onClose} size="large">
                  <CloseIcon fontSize="inherit" />
                </IconButton>
              </Box>
            </Box>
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
                {/* Add top padding to the rest of the content so it doesn't overlap */}
                <Box sx={{ pt: 0 }}>
                  <Divider sx={{ my: -1, mx: 0 }} />
                  {/* Avatar + Info */}
                  <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', px: 4, pt: 4, pb: 0 }}>
                    <Avatar src={userProfile.avatar} sx={{ width: 120, height: 120, fontSize: 60, bgcolor: '#4c064c', color: '#fff', mr: 3, borderRadius: 2 }}>
                      {userProfile.name[0]}
                    </Avatar>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', ml: 3 }}>
                      {/* Name */}
                      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>{userProfile.name}</Typography>
                      
                      {/* Headline - Auto-generated, not editable */}
                      <Typography sx={{ fontWeight: 500, mb: 1, color: '#666', fontStyle: 'italic' }}>
                        {userProfile.headline}
                      </Typography>
                      
                      {/* Location */}
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <LocationOnIcon sx={{ fontSize: 20, mr: 0.5 }} />
                        {isEditing ? (
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <LocationSearch
                              value={drafts.location}
                              onChange={(value) => {
                                setDrafts({ ...drafts, location: value });
                              }}
                              placeholder="Type to search location..."
                              label="Location"
                            />
                          </Box>
                        ) : (
                          <Typography sx={{ fontWeight: 500 }}>{userProfile.location}</Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                   {/* Tabs directly below header, spanning both columns */}
                   <Tabs value={tab} onChange={(_, v) => handleTabChange(v)} sx={{ mb: 0, mt: 3, px: 4 }}>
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
                      {(isEditing ? drafts.experience : userProfile.experience).map((exp, idx) => (
                        <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', mb: 4, width: '100%', position: 'relative' }}>
                          <BusinessIcon sx={{ color: '#4c064c', fontSize: 28, mr: 2, ml: 2 }} />
                          <Box sx={{ flex: 1 }}>
                            {isEditing ? (
                              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <TextField 
                                  size="small" 
                                  label="Company" 
                                  value={exp.company} 
                                  onChange={e => updateExperience(idx, 'company', e.target.value)} 
                                  sx={{ mr: 1, minWidth: 150 }} 
                                />
                                <TextField 
                                  size="small" 
                                  label="Position" 
                                  value={exp.position} 
                                  onChange={e => updateExperience(idx, 'position', e.target.value)} 
                                  sx={{ mr: 1, minWidth: 150 }} 
                                />
                                <DatePicker
                                  label="From"
                                  value={formatDateForPicker(exp.from)}
                                  onChange={(date) => updateExperience(idx, 'from', date ? formatDateForDisplay(date) : '')}
                                  slotProps={{
                                    textField: {
                                      size: 'small',
                                      sx: { mr: 1, minWidth: 120 }
                                    }
                                  }}
                                  views={['year', 'month']}
                                />
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <DatePicker
                                    label="To"
                                    value={exp.to.toLowerCase() === 'present' || exp.to.toLowerCase() === 'current' ? null : formatDateForPicker(exp.to)}
                                    onChange={(date) => updateExperience(idx, 'to', date ? formatDateForDisplay(date) : '')}
                                    slotProps={{
                                      textField: {
                                        size: 'small',
                                        sx: { minWidth: 120 }
                                      }
                                    }}
                                    views={['year', 'month']}
                                  />
                                  <Button
                                    size="small"
                                    variant={exp.to.toLowerCase() === 'present' ? "contained" : "outlined"}
                                    onClick={() => updateExperience(idx, 'to', exp.to.toLowerCase() === 'present' ? '' : 'Present')}
                                    sx={{ 
                                      minWidth: 80,
                                      bgcolor: exp.to.toLowerCase() === 'present' ? '#8e24aa' : 'transparent',
                                      '&:hover': {
                                        bgcolor: exp.to.toLowerCase() === 'present' ? '#7b1fa2' : 'rgba(142, 36, 170, 0.1)'
                                      }
                                    }}
                                  >
                                    Present
                                  </Button>
                                </Box>
                              </Box>
                            ) : (
                              <>
                                <Typography sx={{ fontWeight: 700 }}>{exp.company}</Typography>
                                <Typography sx={{ fontWeight: 500, color: '#888', mb: 0.5 }}>{exp.position}</Typography>
                              </>
                            )}
                          </Box>
                          {!isEditing && (
                            <Typography sx={{ color: '#888', minWidth: 120, textAlign: 'right', fontWeight: 500, ml: 'auto', mr: 6 }}>
                              {exp.from} - {exp.to}
                            </Typography>
                          )}
                        </Box>
                      ))}
                      {isEditing && (
                        <Button startIcon={<AddIcon />} onClick={handleExpAdd} sx={{ color: '#8e24aa', fontWeight: 600, textTransform: 'none', mb: 2 }}>
                          Add Experience
                        </Button>
                      )}
                      
                      {/* Education */}
                      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, mt: 3, position: 'relative' }}>Education</Typography>
                      {(isEditing ? drafts.education : userProfile.education).map((edu, idx) => (
                        <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', mb: 4, width: '100%', position: 'relative' }}>
                          <SchoolIcon sx={{ color: '#4c064c', fontSize: 28, mr: 2, ml: 2 }} />
                          <Box sx={{ flex: 1 }}>
                            {isEditing ? (
                              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <TextField 
                                  size="small" 
                                  label="College" 
                                  value={edu.college} 
                                  onChange={e => updateEducation(idx, 'college', e.target.value)} 
                                  sx={{ mr: 1, minWidth: 150 }} 
                                />
                                <TextField 
                                  size="small" 
                                  label="Degree" 
                                  value={edu.degree} 
                                  onChange={e => updateEducation(idx, 'degree', e.target.value)} 
                                  sx={{ mr: 1, minWidth: 100 }} 
                                />
                                <TextField 
                                  size="small" 
                                  label="Specialization" 
                                  value={edu.specialization} 
                                  onChange={e => updateEducation(idx, 'specialization', e.target.value)} 
                                  sx={{ mr: 1, minWidth: 150 }} 
                                />
                                <DatePicker
                                  label="From"
                                  value={formatDateForPicker(edu.from)}
                                  onChange={(date) => updateEducation(idx, 'from', date ? formatDateForDisplay(date) : '')}
                                  slotProps={{
                                    textField: {
                                      size: 'small',
                                      sx: { mr: 1, minWidth: 100 }
                                    }
                                  }}
                                  views={['year']}
                                />
                                <DatePicker
                                  label="To"
                                  value={formatDateForPicker(edu.to)}
                                  onChange={(date) => updateEducation(idx, 'to', date ? formatDateForDisplay(date) : '')}
                                  slotProps={{
                                    textField: {
                                      size: 'small',
                                      sx: { mr: 1, minWidth: 100 }
                                    }
                                  }}
                                  views={['year']}
                                />
                              </Box>
                            ) : (
                              <>
                                <Typography sx={{ fontWeight: 700 }}>{edu.college}</Typography>
                                <Typography sx={{ fontWeight: 500, color: '#888', mb: 0.5 }}>{edu.degree} ({edu.specialization})</Typography>
                              </>
                            )}
                          </Box>
                          {!isEditing && (
                            <Typography sx={{ color: '#888', minWidth: 120, textAlign: 'right', fontWeight: 500, ml: 'auto', mr: 6 }}>
                              {edu.from} - {edu.to}
                            </Typography>
                          )}
                        </Box>
                      ))}
                      {isEditing && (
                        <Button startIcon={<AddIcon />} onClick={handleEduAdd} sx={{ color: '#8e24aa', fontWeight: 600, textTransform: 'none', mb: 2 }}>
                          Add Education
                        </Button>
                      )}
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
                             {userBlogs.length} posts • {userBlogs.reduce((sum, blog) => sum + blog.heartCount, 0)} total likes
                           </Typography>
                         </Box>
                       </Box>

                       {/* Loading State */}
                       {isLoadingBlogs && (
                         <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                           <CircularProgress />
                         </Box>
                       )}

                       {/* Error State */}
                       {blogsError && (
                         <Box sx={{ 
                           textAlign: 'center', 
                           py: 4,
                           bgcolor: '#ffebee',
                           borderRadius: 2,
                           border: '1px solid #ffcdd2'
                         }}>
                           <Typography variant="body2" sx={{ color: '#d32f2f', mb: 2 }}>
                             {blogsError}
                           </Typography>
                           <Button 
                             variant="outlined" 
                             size="small"
                             onClick={fetchUserBlogs}
                             sx={{ color: '#d32f2f', borderColor: '#d32f2f' }}
                           >
                             Retry
                           </Button>
                         </Box>
                       )}

                       {/* Posts List */}
                       {!isLoadingBlogs && !blogsError && userBlogs.length > 0 && (
                         <Box sx={{ '& > *:last-child': { mb: 0 } }}>
                           {userBlogs.map((blog, index) => {
                             const post = mapBlogToPost(blog);
                             return renderPost(post, index);
                           })}
                         </Box>
                       )}

                       {/* Empty State */}
                       {!isLoadingBlogs && !blogsError && userBlogs.length === 0 && (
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
                             Share your thoughts, achievements, and updates with the community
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
                            {userProfile.jobPostings?.length || 0} postings • {userProfile.jobPostings?.filter(job => job.status === 'OPEN').length || 0} open positions
                          </Typography>
                        </Box>
                      </Box>

                      {/* Job Postings List */}
                      {userProfile.jobPostings && userProfile.jobPostings.length > 0 ? (
                        <Box sx={{ '& > *:last-child': { mb: 0 } }}>
                          {userProfile.jobPostings.map((job, index) => renderJobPosting(job, index))}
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
                            Start posting job opportunities to connect with potential candidates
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
                
                {/* LinkedIn */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 110 }}>
                    <LinkedInIcon sx={{ color: '#0077b5', mr: 1 }} />
                    <Typography sx={{ fontWeight: 600, ml: 1, fontFamily: 'monospace', letterSpacing: 1 }}>LINKEDIN</Typography>
                  </Box>
                  <Box sx={{ flex: 1 }} />
                  {isEditing ? (
                    <TextField
                      value={drafts.linkedin}
                      onChange={e => setDrafts({ ...drafts, linkedin: e.target.value })}
                      size="small"
                      placeholder="Username"
                      sx={{ width: 120 }}
                    />
                  ) : (
                    <Typography sx={{ fontWeight: 400, color: '#222', textAlign: 'right', mr: 2 }}>
                      @{userProfile.social.linkedin}
                    </Typography>
                  )}
                </Box>
                
                {/* Twitter */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 110 }}>
                    <TwitterIcon sx={{ color: '#1da1f2', mr: 1 }} />
                    <Typography sx={{ fontWeight: 600, ml: 1, fontFamily: 'monospace', letterSpacing: 1 }}>TWITTER</Typography>
                  </Box>
                  <Box sx={{ flex: 1 }} />
                  {isEditing ? (
                    <TextField
                      value={drafts.twitter}
                      onChange={e => setDrafts({ ...drafts, twitter: e.target.value })}
                      size="small"
                      placeholder="Username"
                      sx={{ width: 120 }}
                    />
                  ) : (
                    <Typography sx={{ fontWeight: 400, color: '#222', textAlign: 'right', mr: 2 }}>
                      @{userProfile.social.twitter}
                    </Typography>
                  )}
                </Box>
                
                {/* Email */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 110 }}>
                    <EmailIcon sx={{ color: '#ea4335', mr: 1 }} />
                    <Typography sx={{ fontWeight: 600, ml: 1, fontFamily: 'monospace', letterSpacing: 1 }}>EMAIL</Typography>
                  </Box>
                  <Box sx={{ flex: 1 }} />
                  {isEditing ? (
                    <TextField
                      value={drafts.email}
                      onChange={e => setDrafts({ ...drafts, email: e.target.value })}
                      size="small"
                      placeholder="Email"
                      sx={{ width: 120 }}
                    />
                  ) : (
                    <Typography sx={{ fontWeight: 400, color: '#222', textAlign: 'right', mr: 2 }}>
                      {userProfile.social.email}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          </DialogContent>
      </Dialog>
    </LocalizationProvider>
  );
} 