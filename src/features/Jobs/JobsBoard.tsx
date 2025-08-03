'use client';

import React, { useState } from 'react';
import {
  Box, Button, Typography, Grid, Paper, Tabs, Tab, IconButton, InputBase, Divider, Collapse, Avatar, Tooltip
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

// Mock job data
const mockJobs = [
  {
    id: '1',
    title: 'Senior Frontend Developer',
    company: 'Google',
    companyLogo: 'https://logo.clearbit.com/google.com',
    location: 'Mountain View, CA, USA',
    locationData: {
      city: 'Mountain View',
      state: 'CA',
      country: 'USA'
    },
    type: 'Hybrid',
    tags: ['React', 'TypeScript', '5+ years'],
    experience: 5,
    postedAt: new Date().toISOString(),
    postedBy: 'Sarah Johnson',
    description: 'Join our team to build next-generation web applications using React, TypeScript, and modern web technologies. Experience with state management and performance optimization required.',
    jobLink: 'https://careers.google.com/jobs/results/123456789/',
    files: [
      new File([''], 'job-description.pdf', { type: 'application/pdf' }),
      new File([''], 'requirements.pdf', { type: 'application/pdf' })
    ]
  },
  {
    id: '2',
    title: 'Full Stack Developer',
    company: 'Microsoft',
    companyLogo: 'https://logo.clearbit.com/microsoft.com',
    location: 'Seattle, WA, USA',
    locationData: {
      city: 'Seattle',
      state: 'WA',
      country: 'USA'
    },
    type: 'Remote',
    tags: ['Node.js', 'React', '3+ years'],
    experience: 3,
    postedAt: new Date().toISOString(),
    postedBy: 'Mike Chen',
    description: 'Build scalable applications using Node.js, React, and cloud technologies. Experience with Azure and microservices architecture preferred.',
    jobLink: 'https://careers.microsoft.com/us/en/job/987654321/',
    files: [
      new File([''], 'technical-specs.pdf', { type: 'application/pdf' })
    ]
  },
  {
    id: '3',
    title: 'Software Engineer',
    company: 'Apple',
    companyLogo: 'https://logo.clearbit.com/apple.com',
    location: 'Cupertino, CA, USA',
    locationData: {
      city: 'Cupertino',
      state: 'CA',
      country: 'USA'
    },
    type: 'On-Site',
    tags: ['iOS', 'Swift', '2+ years'],
    experience: 2,
    postedAt: new Date('2024-01-15').toISOString(),
    postedBy: 'Emily Davis',
    description: 'Develop innovative iOS applications that millions of users love. Strong Swift and iOS development experience required.',
    jobLink: 'https://jobs.apple.com/en-us/details/200123456/',
    files: []
  },
  {
    id: '4',
    title: 'DevOps Engineer',
    company: 'Amazon',
    companyLogo: 'https://logo.clearbit.com/amazon.com',
    location: 'Seattle, WA, USA',
    locationData: {
      city: 'Seattle',
      state: 'WA',
      country: 'USA'
    },
    type: 'Hybrid',
    tags: ['AWS', 'Docker', '4+ years'],
    experience: 4,
    postedAt: new Date('2024-01-14').toISOString(),
    postedBy: 'Alex Rodriguez',
    description: 'Manage cloud infrastructure and deployment pipelines. Experience with AWS, Docker, and CI/CD tools required.',
    jobLink: 'https://www.amazon.jobs/en/jobs/300123456/',
    files: [
      new File([''], 'infrastructure-overview.pdf', { type: 'application/pdf' }),
      new File([''], 'deployment-guide.pdf', { type: 'application/pdf' }),
      new File([''], 'security-requirements.pdf', { type: 'application/pdf' })
    ]
  },
  {
    id: '5',
    title: 'Data Scientist',
    company: 'Netflix',
    companyLogo: 'https://logo.clearbit.com/netflix.com',
    location: 'Los Gatos, CA, USA',
    locationData: {
      city: 'Los Gatos',
      state: 'CA',
      country: 'USA'
    },
    type: 'Remote',
    tags: ['Python', 'ML', '6+ years'],
    experience: 6,
    postedAt: new Date('2024-01-13').toISOString(),
    postedBy: 'Lisa Wang',
    description: 'Build machine learning models to improve user experience. Strong Python, statistics, and ML framework experience required.',
    jobLink: 'https://jobs.netflix.com/',
    files: [
      new File([''], 'ml-framework-details.pdf', { type: 'application/pdf' })
    ]
  },
  {
    id: '6',
    title: 'Product Manager',
    company: 'Meta',
    companyLogo: 'https://logo.clearbit.com/meta.com',
    location: 'Menlo Park, CA, USA',
    locationData: {
      city: 'Menlo Park',
      state: 'CA',
      country: 'USA'
    },
    type: 'On-Site',
    tags: ['Product Strategy', 'Agile', '7+ years'],
    experience: 7,
    postedAt: new Date('2024-01-12').toISOString(),
    postedBy: 'David Kim',
    description: 'Lead product strategy and development for social media features. Experience with user research and agile methodologies required.',
    jobLink: 'https://careers.meta.com/jobs/500123456/',
    files: []
  },
  {
    id: '7',
    title: 'UI/UX Designer',
    company: 'Adobe',
    location: 'San Jose, CA',
    type: 'Hybrid',
    tags: ['Figma', 'Design Systems', '3+ years'],
    experience: 3,
    postedAt: new Date('2024-01-11').toISOString(),
    postedBy: 'Rachel Green',
    description: 'Create beautiful and intuitive user interfaces. Experience with Figma, design systems, and user research required.',
    jobLink: 'https://careers.adobe.com/us/en/job/600123456/',
    files: [
      new File([''], 'design-guidelines.pdf', { type: 'application/pdf' }),
      new File([''], 'portfolio-requirements.pdf', { type: 'application/pdf' })
    ]
  },
  {
    id: '8',
    title: 'Backend Developer',
    company: 'Uber',
    location: 'San Francisco, CA',
    type: 'Remote',
    tags: ['Java', 'Spring', '4+ years'],
    experience: 4,
    postedAt: new Date('2024-01-10').toISOString(),
    postedBy: 'Tom Wilson',
    description: 'Build scalable backend services for ride-sharing platform. Experience with Java, Spring, and microservices required.',
    jobLink: 'https://www.uber.com/careers/jobs/700123456/',
    files: [
      new File([''], 'api-specifications.pdf', { type: 'application/pdf' }),
      new File([''], 'system-architecture.pdf', { type: 'application/pdf' })
    ]
  },
];

const currentUser = 'Current User';

const JobsBoard: React.FC = () => {
  const [tab, setTab] = useState(0); // 0: JOBS, 1: My Postings
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ position: '', company: '', experience: '' });
  const [appliedFilters, setAppliedFilters] = useState({ position: '', company: '', experience: '' });
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [jobs, setJobs] = useState(mockJobs);

  // Filter jobs based on tab
  const filteredJobsByTab = tab === 0
    ? jobs.filter(job => 
        (!(job as any).status || (job as any).status !== 'closed') // Hide closed jobs
      )
    : jobs.filter(job => job.postedBy === currentUser); // Show all user's jobs including closed ones

  // Search logic (applied on change)
  const searchFilteredJobs = filteredJobsByTab.filter(job => {
    if (!search) return true;
    return job.title.toLowerCase().includes(search.toLowerCase()) ||
           job.company.toLowerCase().includes(search.toLowerCase()) ||
           job.location.toLowerCase().includes(search.toLowerCase());
  });

  // Filter logic (applied only when Apply button is clicked)
  const filteredJobs = searchFilteredJobs.filter(job => {
    const matchesPosition = appliedFilters.position ? job.title.toLowerCase().includes(appliedFilters.position.toLowerCase()) : true;
    const matchesCompany = appliedFilters.company ? job.company.toLowerCase().includes(appliedFilters.company.toLowerCase()) : true;
    const matchesExperience = appliedFilters.experience ? job.experience >= parseInt(appliedFilters.experience) : true;
    return matchesPosition && matchesCompany && matchesExperience;
  });

  const handleApplyFilters = () => {
    setAppliedFilters(filters);
  };

  const handleClearFilters = () => {
    setFilters({ position: '', company: '', experience: '' });
    setAppliedFilters({ position: '', company: '', experience: '' });
  };

  const handleJobPosted = (newJob: any) => {
    setJobs(prevJobs => [newJob, ...prevJobs]);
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
        }}>
          {filteredJobs.length === 0 ? (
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
            filteredJobs.map((job: any, idx: number) => {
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
                  onClick={() => setSelectedJob(job)}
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
                        👤 Posted by {job.postedBy}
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
            })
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
            onClose={() => setSelectedJob(null)}
            currentUser={currentUser}
            onDeleteJob={handleDeleteJob}
            onCloseJob={handleCloseJob}
          />
        </Box>
      </Box>
      
      {/* Post Job Modal */}
      <JobPostModal 
        open={postModalOpen} 
        onClose={() => setPostModalOpen(false)} 
        onJobPosted={handleJobPosted}
      />
    </Box>
  );
};

export default JobsBoard; 