'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Box, Button, Typography, Grid, Paper, Tabs, Tab, IconButton, InputBase, Divider, Collapse, Avatar, Tooltip, CircularProgress
} from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import AddIcon from '@mui/icons-material/Add';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import BusinessIcon from '@mui/icons-material/Business';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import HomeIcon from '@mui/icons-material/Home';
import ComputerIcon from '@mui/icons-material/Computer';
import JobDetails from './JobDetails';
import JobPostModal from './JobPostModal';
import { getCompanyLogo, handleLogoError } from '../../lib/utils';
import { formatLocationDisplay } from '../../lib/utils';
import { getJobPosts, JobPost as ApiJobPost } from '../../services/jobs';
import { useUser } from '../../contexts/UserContext';

// Helper function to map API job data to UI format
const mapApiJobToUI = (apiJob: ApiJobPost) => ({
  id: apiJob._id,
  title: apiJob.position,
  company: apiJob.company.company,
  companyLogo: apiJob.company.logo,
  location: 'N/A', // Not available in API response
  locationData: {
    city: 'N/A',
    state: 'N/A',
    country: 'N/A'
  },
  type: apiJob.mode.charAt(0).toUpperCase() + apiJob.mode.slice(1), // Capitalize first letter
  tags: [`${apiJob.experience.min}-${apiJob.experience.max} years`], // Use min-max experience as tag
  postedAt: apiJob.createdAt,
  postedBy: 'Test', // Default posted by name
  postedById: apiJob.createdBy, // Store createdBy for future usage
  createdBy: apiJob.createdBy // Add for ownership detection
});

const JobsBoard: React.FC = () => {
  const { user } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(0); // 0: JOBS, 1: My Postings
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ position: '', company: '', experience: '' });
  const [appliedFilters, setAppliedFilters] = useState({ position: '', company: '', experience: '' });
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editJobData, setEditJobData] = useState<any>(null);
  const [editJobId, setEditJobId] = useState<string | null>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Load jobs from API
  const loadJobs = useCallback(async (page: number = 1, append: boolean = false) => {
    try {
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      const response = await getJobPosts(page, 15);
      const newJobs = response.data.jobPosts.map(mapApiJobToUI);
      
      if (append) {
        setJobs(prevJobs => [...prevJobs, ...newJobs]);
      } else {
        setJobs(newJobs);
      }
      
      setHasMore(response.pagination.next !== null);
      setCurrentPage(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load jobs');
      console.error('Error loading jobs:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Load initial jobs
  useEffect(() => {
    if (tab === 0) {
      loadJobs(1, false);
    }
  }, [tab, loadJobs]);

  // Handle URL query parameter for jobId
  useEffect(() => {
    const jobId = searchParams.get('jobId');
    if (jobId && tab === 0) {
      // Find job in current list or set as selected
      const job = jobs.find(j => j.id === jobId);
      if (job) {
        setSelectedJob(job);
      }
    } else if (!jobId) {
      setSelectedJob(null);
    }
  }, [searchParams, tab]); // Removed 'jobs' from dependency array

  // Load more jobs when scrolling
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 5 && !loadingMore && hasMore && tab === 0) {
      loadJobs(currentPage + 1, true);
    }
  }, [loadingMore, hasMore, currentPage, loadJobs, tab]);

  // Filter jobs based on tab
  const filteredJobsByTab = tab === 0
    ? jobs.filter(job => 
        (!(job as any).status || (job as any).status !== 'closed') // Hide closed jobs
      )
    : jobs.filter(job => job.postedBy === user?.userName || job.postedById === user?._id); // Show all user's jobs including closed ones

  // Search logic (applied on change) - DISABLED as requested
  const searchFilteredJobs = filteredJobsByTab; // Disabled search functionality

  // Filter logic (applied only when Apply button is clicked) - DISABLED as requested
  const filteredJobs = searchFilteredJobs; // Disabled filter functionality

  const handleApplyFilters = () => {
    setAppliedFilters(filters);
  };

  const handleClearFilters = () => {
    setFilters({ position: '', company: '', experience: '' });
    setAppliedFilters({ position: '', company: '', experience: '' });
  };

  const handleJobPosted = (newJob: any) => {
    if (editJobId) {
      // For edit mode, update the selected job with new data
      setSelectedJob(newJob);
      // Also update the job in the jobs list
      setJobs(prevJobs => 
        prevJobs.map(job => 
          job.id === editJobId ? {
            ...job,
            title: newJob.title,
            company: typeof newJob.company === 'string' ? newJob.company : newJob.company.company,
            companyLogo: newJob.companyLogo,
            type: newJob.type,
            tags: [`${newJob.experienceMin}-${newJob.experienceMax} years`],
            jobLink: newJob.jobLink,
            description: newJob.description
          } : job
        )
      );
    } else {
      // For create mode, reload jobs from API to get the latest data
      loadJobs(1, false);
    }
  };

  const handleEditJob = (jobData: any) => {
    setEditJobData(jobData);
    setEditJobId(jobData.id);
    setPostModalOpen(true);
  };

  // Update URL when job is selected
  const handleJobSelect = (job: any) => {
    setSelectedJob(job);
    const params = new URLSearchParams(searchParams.toString());
    params.set('jobId', job.id);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  // Clear job selection
  const handleJobClose = () => {
    setSelectedJob(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('jobId');
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleDeleteJob = (jobId: string) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      setJobs(prevJobs => prevJobs.filter(job => job.id !== jobId));
      setSelectedJob(null); // Clear selection if deleted job was selected
    }
  };

  const handleCloseJob = (jobId: string) => {
    if (window.confirm('Are you sure you want to close this job? It will no longer be visible to applicants.')) {
      setJobs(prevJobs => prevJobs.map(job => 
        job.id === jobId ? { ...job, status: 'closed' } : job
      ));
    }
  };

  // Function to get location type icon and tooltip
  const getLocationTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'hybrid':
        return { icon: <ComputerIcon sx={{ fontSize: 16, color: 'var(--primary)' }} />, tooltip: 'Hybrid' };
      case 'remote':
        return { icon: <HomeIcon sx={{ fontSize: 16, color: 'var(--accent)' }} />, tooltip: 'Remote' };
      case 'on-site':
      case 'onsite':
        return { icon: <LocationOnIcon sx={{ fontSize: 16, color: 'var(--text-primary)' }} />, tooltip: 'On-Site' };
      default:
        return { icon: <LocationOnIcon sx={{ fontSize: 16, color: 'var(--text-primary)' }} />, tooltip: type };
    }
  };

  return (
    <Box sx={{ 
      p: 0, 
      width: '100%', 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column', 
      backgroundColor: 'var(--background)',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        px: { xs: 2, sm: 3 }, 
        py: { xs: 1, sm: 1.5 }, 
        minHeight: 0, 
        backgroundColor: 'white',
        borderBottom: '1px solid var(--border)'
      }}>
        <Typography variant="h4" sx={{ 
          fontWeight: 700, 
          color: 'var(--primary)', 
          flex: 1, 
          display: 'flex', 
          alignItems: 'center', 
          fontSize: { xs: '1.25rem', sm: '1.5rem' } 
        }}>
          <WorkOutlineIcon sx={{ 
            fontSize: { xs: 24, sm: 28 }, 
            color: 'var(--primary)', 
            mr: 2 
          }} /> 
          Jobs Board
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ 
            background: 'var(--primary)', 
            textTransform: 'none', 
            fontWeight: 600, 
            borderRadius: '8px', 
            py: { xs: 1, sm: 1.5 }, 
            px: { xs: 2, sm: 3 },
            minHeight: 0,
            '&:hover': { 
              background: 'var(--accent)',
              transform: 'translateY(-1px)',
              boxShadow: 'var(--shadow-md)'
            }
          }}
          onClick={() => setPostModalOpen(true)}
        >
          Create an opening
        </Button>
      </Box>
      
      {/* Tabs */}
      <Tabs 
        value={tab} 
        onChange={(_, v) => setTab(v)} 
        sx={{ 
          mb: 0, 
          px: { xs: 1, sm: 2 }, 
          backgroundColor: 'white', 
          borderBottom: '1px solid var(--border)',
          '& .MuiTab-root': {
            color: 'var(--text-primary)',
            fontWeight: 600,
            fontSize: { xs: '0.9rem', sm: '1rem' },
            '&.Mui-selected': {
              color: 'var(--primary)'
            }
          },
          '& .MuiTabs-indicator': {
            backgroundColor: 'var(--primary)'
          }
        }}
      >
        <Tab label="JOBS" />
        <Tab label="My Postings" />
      </Tabs>
      
      {/* Search & Filter Row */}
      <Box sx={{ 
        px: { xs: 1, sm: 2 }, 
        borderBottom: '1px solid var(--border)',
        backgroundColor: 'white'
      }}>
        <Box sx={{ pb: 1, pt: 1.5 }}>
          <Typography sx={{ 
            fontWeight: 600, 
            color: 'var(--primary)', 
            fontSize: { xs: '0.8rem', sm: '0.9rem' }, 
            pb: 0.5 
          }}>
            Search job
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <InputBase
                placeholder="Search jobs, companies, or locations..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                sx={{ 
                  px: 2, 
                  py: 1, 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  flex: 1, 
                  fontWeight: 500, 
                  backgroundColor: 'white',
                  '&:focus-within': { 
                    borderColor: 'var(--primary)',
                    boxShadow: '0 0 0 2px rgba(51, 5, 54, 0.1)'
                  },
                  '& input': {
                    fontSize: { xs: '0.9rem', sm: '1rem' }
                  }
                }}
                startAdornment={<SearchIcon sx={{ color: 'var(--accent)', mr: 1 }} />}
              />
            </Box>
            <IconButton 
              onClick={() => setShowFilters(f => !f)}
              sx={{ 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                p: 1,
                color: showFilters ? 'var(--primary)' : 'var(--accent)',
                '&:hover': { 
                  borderColor: 'var(--primary)', 
                  backgroundColor: 'rgba(173, 93, 185, 0.04)',
                  transform: 'translateY(-1px)'
                }
              }}
            >
              <FilterListIcon />
            </IconButton>
          </Box>
        </Box>
        
        {/* Collapsible Filters */}
        <Collapse in={showFilters}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: { xs: 1, sm: 2 }, 
            flexWrap: 'wrap', 
            pb: 1.5 
          }}>
            <Typography sx={{ 
              fontWeight: 600, 
              color: 'var(--primary)', 
              fontSize: { xs: '0.8rem', sm: '0.9rem' } 
            }}>
              Filter by
            </Typography>
            <InputBase
              placeholder="Position"
              value={filters.position}
              onChange={e => setFilters(f => ({ ...f, position: e.target.value }))}
              sx={{ 
                px: 2, 
                py: 1, 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                minWidth: { xs: 150, sm: 200 }, 
                fontWeight: 500, 
                backgroundColor: 'white',
                '&:focus-within': { 
                  borderColor: 'var(--primary)',
                  boxShadow: '0 0 0 2px rgba(51, 5, 54, 0.1)'
                },
                '& input': {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' }
                }
              }}
            />
            <InputBase
              placeholder="Company"
              value={filters.company}
              onChange={e => setFilters(f => ({ ...f, company: e.target.value }))}
              sx={{ 
                px: 2, 
                py: 1, 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                minWidth: { xs: 150, sm: 200 }, 
                fontWeight: 500, 
                backgroundColor: 'white',
                '&:focus-within': { 
                  borderColor: 'var(--primary)',
                  boxShadow: '0 0 0 2px rgba(51, 5, 54, 0.1)'
                },
                '& input': {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' }
                }
              }}
            />
            <InputBase
              placeholder="Experience (years)"
              value={filters.experience}
              onChange={e => {
                const value = e.target.value;
                // Allow empty input or positive numbers only
                if (value === '' || /^\d+$/.test(value)) {
                  setFilters(f => ({ ...f, experience: value }));
                }
              }}
              type="number"
              inputMode="numeric"
              sx={{ 
                px: 2, 
                py: 1, 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                minWidth: { xs: 150, sm: 200 }, 
                fontWeight: 500, 
                backgroundColor: 'white',
                '&:focus-within': { 
                  borderColor: 'var(--primary)',
                  boxShadow: '0 0 0 2px rgba(51, 5, 54, 0.1)'
                },
                '& input': {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' }
                }
              }}
            />
            <Box sx={{ 
              flex: 1, 
              display: 'flex', 
              justifyContent: 'flex-end', 
              gap: 1.5 
            }}>
              <Button 
                variant="outlined"
                onClick={handleClearFilters}
                sx={{ 
                  borderColor: 'var(--primary)', 
                  color: 'var(--primary)',
                  textTransform: 'none', 
                  fontWeight: 600, 
                  borderRadius: '8px',
                  px: { xs: 2, sm: 3 },
                  py: 0.75,
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  '&:hover': { 
                    borderColor: 'var(--accent)', 
                    backgroundColor: 'rgba(173, 93, 185, 0.04)',
                    transform: 'translateY(-1px)'
                  }
                }}
              >
                Clear
              </Button>
              <Button 
                variant="contained" 
                onClick={handleApplyFilters}
                sx={{ 
                  background: 'var(--primary)', 
                  textTransform: 'none', 
                  fontWeight: 600, 
                  borderRadius: '8px',
                  px: { xs: 2, sm: 3 },
                  py: 0.75,
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  '&:hover': { 
                    background: 'var(--accent)',
                    transform: 'translateY(-1px)',
                    boxShadow: 'var(--shadow-md)'
                  }
                }}
              >
                Apply
              </Button>
            </Box>
          </Box>
        </Collapse>
      </Box>
      
      {/* Main Content: Two-column layout */}
      <Box sx={{ 
        flex: 1, 
        display: 'flex', 
        minHeight: 0, 
        overflow: 'hidden'
      }}>
        {/* Left: Job List */}
        <Box sx={{ 
          width: { xs: '100%', md: 420 }, 
          borderRight: { xs: 'none', md: '1px solid var(--border)' }, 
          overflowY: 'auto', 
          backgroundColor: 'white', 
          display: { xs: selectedJob ? 'none' : 'block', md: 'block' }
        }}
        onScroll={handleScroll}
        >
          {loading ? (
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              py: 6,
              height: '100%'
            }}>
              <CircularProgress sx={{ color: 'var(--primary)' }} />
            </Box>
          ) : error ? (
            <Box sx={{ 
              textAlign: 'center', 
              py: 6,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <Typography variant="h6" sx={{ 
                color: 'var(--text-primary)',
                opacity: 0.7,
                fontSize: { xs: '1rem', sm: '1.25rem' },
                mb: 2
              }}>
                {error}
              </Typography>
              <Button 
                variant="contained" 
                onClick={() => loadJobs(1, false)}
                sx={{ 
                  background: 'var(--primary)',
                  textTransform: 'none',
                  fontWeight: 600
                }}
              >
                Try Again
              </Button>
            </Box>
          ) : filteredJobs.length === 0 ? (
            <Box sx={{ 
              textAlign: 'center', 
              py: 6,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <Typography variant="h6" sx={{ 
                color: 'var(--text-primary)',
                opacity: 0.7,
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}>
                No jobs found.
              </Typography>
            </Box>
          ) : (
            <>
              {filteredJobs.map((job: any, idx: number) => {
              const locationType = getLocationTypeIcon(job.type);
              return (
                <Box
                  key={job.id + idx}
                  sx={{ 
                    cursor: 'pointer', 
                    borderBottom: '1px solid var(--border)', 
                    '&:hover': { 
                      background: 'rgba(173, 93, 185, 0.04)',
                      transform: 'translateX(2px)'
                    }, 
                    backgroundColor: selectedJob?.id === job.id ? 'rgba(173, 93, 185, 0.08)' : 'white',
                    transition: 'all var(--transition-fast)'
                  }}
                    onClick={() => handleJobSelect(job)}
                >
                  <Box sx={{ display: 'flex', p: { xs: 1.5, sm: 2 }, alignItems: 'center' }}>
                    {/* Company Logo - Left Center */}
                    <Avatar
                      src={getCompanyLogo(job.companyLogo)}
                      onError={handleLogoError}
                      sx={{ 
                        width: { xs: 50, sm: 60 }, 
                        height: { xs: 50, sm: 60 }, 
                        bgcolor: 'var(--background)', 
                        mr: 2,
                        flexShrink: 0
                      }}
                    >
                      <BusinessIcon sx={{ 
                        fontSize: { xs: 24, sm: 30 }, 
                        color: 'var(--accent)' 
                      }} />
                    </Avatar>
                    
                    {/* Job Details - Center */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      {/* Job Title */}
                      <Typography variant="subtitle1" sx={{ 
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        fontSize: { xs: '0.9rem', sm: '1rem' },
                        mb: 1
                      }}>
                        {job.title}
                      </Typography>
                      
                      {/* Company Name */}
                      <Typography variant="body2" sx={{ 
                        fontWeight: 600, 
                        color: 'var(--primary)',
                        fontSize: { xs: '0.8rem', sm: '0.875rem' },
                        mb: 0.75
                      }}>
                        {job.company}
                      </Typography>
                      
                      {/* Location */}
                      <Typography variant="body2" sx={{ 
                        color: 'var(--text-primary)',
                        fontSize: { xs: '0.75rem', sm: '0.8rem' },
                        mb: 0.75,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5
                      }}>
                        📍 {formatLocationDisplay(job.locationData, job.location)}
                      </Typography>
                      
                      {/* Posted By */}
                      <Typography variant="body2" sx={{ 
                        color: 'var(--text-primary)', 
                        fontSize: { xs: '0.7rem', sm: '0.8rem' },
                        mb: 0.5,
                        opacity: 0.8
                      }}>
                        👤 Posted by {job.createdBy === user?._id ? 'You' : job.postedBy}
                      </Typography>
                      
                      {/* Posted Date */}
                      <Typography variant="body2" sx={{ 
                        color: 'var(--text-primary)', 
                        fontSize: { xs: '0.7rem', sm: '0.8rem' }, 
                        opacity: 0.6
                      }}>
                        📅 {new Date(job.postedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}
                      </Typography>
                    </Box>
                    
                    {/* Job Type Icon - Right Center */}
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      ml: 1.5,
                      flexShrink: 0
                    }}>
                      <Tooltip title={locationType.tooltip} arrow>
                        <Box sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          backgroundColor: 'rgba(173, 93, 185, 0.15)',
                          color: 'var(--accent)',
                          border: '1px solid rgba(173, 93, 185, 0.2)'
                        }}>
                          {React.cloneElement(locationType.icon, { 
                            sx: { fontSize: { xs: 18, sm: 20 } } 
                          })}
                        </Box>
                      </Tooltip>
                    </Box>
                  </Box>
                </Box>
              );
              })}
              
              {/* Loading more indicator */}
              {loadingMore && (
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center', 
                  py: 2
                }}>
                  <CircularProgress size={24} sx={{ color: 'var(--primary)' }} />
                </Box>
              )}
            </>
          )}
        </Box>
        
        {/* Right: Job Details or Placeholder */}
        <Box sx={{ 
          display: { xs: selectedJob ? 'flex' : 'none', md: 'flex' },
          flex: 1,
          minHeight: 0,
          overflow: 'hidden'
        }}>
          <JobDetails 
            selectedJob={selectedJob} 
            onClose={handleJobClose}
            currentUser={user?._id}
            onDeleteJob={handleDeleteJob}
            onCloseJob={handleCloseJob}
            onEditJob={handleEditJob}
          />
        </Box>
      </Box>
      
      {/* Post Job Modal */}
      <JobPostModal 
        open={postModalOpen} 
        onClose={() => {
          setPostModalOpen(false);
          setEditJobData(null);
          setEditJobId(null);
        }} 
        onJobPosted={handleJobPosted}
        editMode={!!editJobData}
        jobData={editJobData}
        jobId={editJobId}
      />
    </Box>
  );
};

export default JobsBoard; 