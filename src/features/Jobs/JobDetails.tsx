'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  IconButton, 
  Avatar, 
  Menu, 
  MenuItem, 
  ListItemIcon, 
  ListItemText,
  CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import BusinessIcon from '@mui/icons-material/Business';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ChatIcon from '@mui/icons-material/Chat';
import LinkIcon from '@mui/icons-material/Link';
import ReportIcon from '@mui/icons-material/Report';
import { getCompanyLogo, handleLogoError } from '../../lib/utils';
import { formatLocationDisplay } from '../../lib/utils';
import ReportModal from '../../components/shared/ReportModal';
import { getJobPostById } from '../../services/jobs';
import LoadingOverlay from '../../components/UI/LoadingOverlay';

interface JobDetailsProps {
  selectedJob: any;
  onClose?: () => void;
  currentUser?: string;
  onDeleteJob?: (jobId: string) => void;
  onCloseJob?: (jobId: string) => void;
}

const JobDetails: React.FC<JobDetailsProps> = React.memo(({ selectedJob, onClose, currentUser, onDeleteJob, onCloseJob }) => {
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [jobDetails, setJobDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Memoize handlers to prevent unnecessary re-renders
  const handleMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(event.currentTarget);
  }, []);

  const handleMenuClose = useCallback(() => {
    setMenuAnchorEl(null);
  }, []);

  const handleReportClick = useCallback(() => {
    handleMenuClose();
    setReportModalOpen(true);
  }, [handleMenuClose]);

  const handleReportSubmit = useCallback((issueType: string, description: string) => {
    // Handle report submission here
    console.log('Report submitted:', { issueType, description, jobId: selectedJob?.id });
    setReportModalOpen(false);
  }, [selectedJob?.id]);

  const handleCloseReportModal = useCallback(() => {
    setReportModalOpen(false);
  }, []);

  // Memoize expensive calculations
  const getDaysAgo = useCallback((postedAt: string) => {
    const posted = new Date(postedAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - posted.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }, []);

  // Fetch job details when selectedJob changes
  useEffect(() => {
    if (selectedJob?.id) {
      setLoading(true);
      setError(null);
      
      getJobPostById(selectedJob.id)
        .then(response => {
          const jobPost = response.data.jobPost;
          setJobDetails({
            id: jobPost._id,
            title: jobPost.position,
            company: jobPost.company.company,
            companyLogo: jobPost.company.logo,
            location: 'N/A', // Not available in API response
            locationData: {
              city: 'N/A',
              state: 'N/A',
              country: 'N/A'
            },
            type: jobPost.mode.charAt(0).toUpperCase() + jobPost.mode.slice(1),
            tags: [`${jobPost.experience.min}-${jobPost.experience.max} years`],
            experience: jobPost.experience.min,
            experienceMin: jobPost.experience.min,
            experienceMax: jobPost.experience.max,
            postedAt: jobPost.createdAt,
            postedBy: 'N/A', // Not available in API response
            description: jobPost.description,
            jobLink: jobPost.jobLink,
            files: [], // Not available in API response
            status: jobPost.status
          });
        })
        .catch(err => {
          setError(err instanceof Error ? err.message : 'Failed to load job details');
          console.error('Error loading job details:', err);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setJobDetails(null);
    }
  }, [selectedJob?.id]);

  // Memoize the days ago calculation
  const daysAgo = useMemo(() => 
    jobDetails ? getDaysAgo(jobDetails.postedAt) : 0, 
    [jobDetails, getDaysAgo]
  );

  if (!selectedJob) {
    return (
      <Box sx={{ 
        flex: 1, 
        minWidth: 0, 
        p: { xs: 2, sm: 3 }, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        backgroundColor: 'var(--background)',
        height: '100%'
      }}>
        <Box sx={{ 
          textAlign: 'center', 
          mb: 3, 
          width: '100%', 
          maxWidth: 400,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1
        }}>
          <Typography variant="h6" sx={{ 
            color: 'var(--text-primary)',
            opacity: 0.7,
            fontSize: { xs: '1rem', sm: '1.25rem' }
          }}>
            Select a job to view details
          </Typography>
        </Box>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{ 
        flex: 1, 
        minWidth: 0, 
        backgroundColor: 'white',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <CircularProgress sx={{ color: 'var(--primary)', mb: 2 }} />
        <Typography variant="body2" sx={{ 
          color: 'var(--text-primary)',
          opacity: 0.7
        }}>
          Loading job details...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ 
        flex: 1, 
        minWidth: 0, 
        p: { xs: 2, sm: 3 }, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        backgroundColor: 'white',
        height: '100%'
      }}>
        <Typography variant="h6" sx={{ 
          color: 'var(--text-primary)',
          opacity: 0.7,
          fontSize: { xs: '1rem', sm: '1.25rem' },
          mb: 2,
          textAlign: 'center'
        }}>
          {error}
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => {
            setError(null);
            setLoading(true);
            getJobPostById(selectedJob.id)
              .then(response => {
                const jobPost = response.data.jobPost;
                setJobDetails({
                  id: jobPost._id,
                  title: jobPost.position,
                  company: jobPost.company.company,
                  companyLogo: jobPost.company.logo,
                  location: 'N/A',
                  locationData: {
                    city: 'N/A',
                    state: 'N/A',
                    country: 'N/A'
                  },
                  type: jobPost.mode.charAt(0).toUpperCase() + jobPost.mode.slice(1),
                  tags: [`${jobPost.experience.min}-${jobPost.experience.max} years`],
                  experience: jobPost.experience.min,
                  experienceMin: jobPost.experience.min,
                  experienceMax: jobPost.experience.max,
                  postedAt: jobPost.createdAt,
                  postedBy: 'N/A',
                  description: jobPost.description,
                  jobLink: jobPost.jobLink,
                  files: [],
                  status: jobPost.status
                });
              })
              .catch(err => {
                setError(err instanceof Error ? err.message : 'Failed to load job details');
              })
              .finally(() => {
                setLoading(false);
              });
          }}
          sx={{ 
            background: 'var(--primary)',
            textTransform: 'none',
            fontWeight: 600
          }}
        >
          Try Again
        </Button>
      </Box>
    );
  }

  if (!jobDetails) {
    return (
      <Box sx={{ 
        flex: 1, 
        minWidth: 0, 
        p: { xs: 2, sm: 3 }, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        backgroundColor: 'white',
        height: '100%'
      }}>
        <Box sx={{ 
          textAlign: 'center', 
          mb: 3, 
          width: '100%', 
          maxWidth: 400,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1
        }}>
          <Box sx={{ 
            width: { xs: 80, sm: 100, md: 120 }, 
            height: { xs: 80, sm: 100, md: 120 }, 
            borderRadius: '50%', 
            bgcolor: 'var(--accent)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
            opacity: 0.1
          }}>
            <BusinessIcon sx={{ fontSize: { xs: 40, sm: 50, md: 60 }, color: 'var(--primary)' }} />
          </Box>
          <Typography variant="h5" sx={{ 
            fontWeight: 700, 
            color: 'var(--primary)', 
            mb: 1, 
            fontSize: { xs: '1.2rem', sm: '1.5rem' } 
          }}>
            No Job Selected
          </Typography>
          <Typography variant="body1" sx={{ 
            color: 'var(--text-primary)', 
            fontSize: { xs: '0.9rem', sm: '1rem' },
            opacity: 0.7
          }}>
            Select a job from the list to view detailed information.
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      flex: 1, 
      minWidth: 0, 
      backgroundColor: 'white', 
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Header Section - Fixed */}
      <Box sx={{ 
        p: { xs: 2, sm: 3 }, 
        borderBottom: '1px solid var(--border)',
        backgroundColor: 'white',
        flexShrink: 0
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 } }}>
            <Avatar
              src={getCompanyLogo(jobDetails.companyLogo)}
              onError={handleLogoError}
              sx={{ 
                width: { xs: 60, sm: 80 }, 
                height: { xs: 60, sm: 80 }, 
                bgcolor: 'var(--background)'
              }}
            >
              <BusinessIcon sx={{ fontSize: { xs: 24, sm: 30 }, color: 'var(--accent)' }} />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                textTransform: 'uppercase', 
                mb: 0.5,
                color: 'var(--primary)',
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}>
                {jobDetails.company}
              </Typography>
              <Typography variant="body2" sx={{ 
                color: 'var(--text-primary)', 
                mb: 0.5,
                fontSize: { xs: '0.8rem', sm: '0.875rem' }
              }}>
                Posted By : <span style={{ color: 'var(--accent)', cursor: 'pointer' }}>{jobDetails.postedBy}</span>
              </Typography>
              <Typography variant="body2" sx={{ 
                color: 'var(--text-primary)',
                fontSize: { xs: '0.8rem', sm: '0.875rem' }
              }}>
                Posted {daysAgo} days ago
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton 
              size="small" 
              onClick={handleMenuOpen}
              sx={{ 
                color: 'var(--accent)',
                '&:hover': {
                  backgroundColor: 'rgba(173, 93, 185, 0.1)'
                }
              }}
            >
              <MoreVertIcon />
            </IconButton>
            <IconButton 
              size="small" 
              onClick={onClose}
              sx={{ 
                color: 'var(--text-primary)',
                '&:hover': {
                  backgroundColor: 'rgba(26, 26, 26, 0.1)'
                }
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* Menu */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            borderRadius: '8px',
            boxShadow: 'var(--shadow-lg)',
            minWidth: 200,
            border: '1px solid var(--border)'
          }
        }}
      >
        <MenuItem onClick={handleMenuClose} disabled>
          <ListItemIcon>
            <ChatIcon sx={{ fontSize: 20, color: 'var(--disabled)' }} />
          </ListItemIcon>
          <ListItemText 
            primary="Send as DM" 
            sx={{ 
              '& .MuiListItemText-primary': { 
                color: 'var(--disabled)',
                fontSize: '0.9rem'
              } 
            }} 
          />
        </MenuItem>
        <MenuItem onClick={handleMenuClose} disabled>
          <ListItemIcon>
            <LinkIcon sx={{ fontSize: 20, color: 'var(--disabled)' }} />
          </ListItemIcon>
          <ListItemText 
            primary="Copy Link" 
            sx={{ 
              '& .MuiListItemText-primary': { 
                color: 'var(--disabled)',
                fontSize: '0.9rem'
              } 
            }} 
          />
        </MenuItem>
        <MenuItem onClick={handleReportClick}>
          <ListItemIcon>
            <ReportIcon sx={{ fontSize: 20, color: 'var(--error)' }} />
          </ListItemIcon>
          <ListItemText 
            primary="Report" 
            sx={{ 
              '& .MuiListItemText-primary': { 
                color: 'var(--error)',
                fontSize: '0.9rem',
                fontWeight: 500
              } 
            }} 
          />
        </MenuItem>
      </Menu>

      {/* Scrollable Content Section */}
      <Box sx={{ 
        flex: 1,
        overflow: 'auto',
      }}>
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h4" sx={{ 
            fontWeight: 700, 
            mb: 1.5,
            color: 'var(--text-primary)',
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' }
          }}>
                            {jobDetails.title}
          </Typography>

          {/* Location, Experience, Mode Row */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1.5, sm: 3 }, 
            mb: 2.5 
          }}>
            <Box>
              <Typography variant="body2" sx={{ 
                color: 'var(--text-primary)', 
                mb: 0.5,
                opacity: 0.7,
                fontSize: { xs: '0.8rem', sm: '0.875rem' }
              }}>
                Location
              </Typography>
              <Typography variant="body1" sx={{ 
                fontWeight: 600,
                color: 'var(--text-primary)',
                fontSize: { xs: '0.9rem', sm: '1rem' }
              }}>
                {formatLocationDisplay(jobDetails.locationData, jobDetails.location)}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ 
                color: 'var(--text-primary)', 
                mb: 0.5,
                opacity: 0.7,
                fontSize: { xs: '0.8rem', sm: '0.875rem' }
              }}>
                Years Of Experience
              </Typography>
              <Typography variant="body1" sx={{ 
                fontWeight: 600,
                color: 'var(--text-primary)',
                fontSize: { xs: '0.9rem', sm: '1rem' }
              }}>
                {jobDetails.experienceMin}-{jobDetails.experienceMax} years
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" sx={{ 
                color: 'var(--text-primary)', 
                mb: 0.5,
                opacity: 0.7,
                fontSize: { xs: '0.8rem', sm: '0.875rem' }
              }}>
                Mode
              </Typography>
              <Typography variant="body1" sx={{ 
                fontWeight: 600,
                color: 'var(--text-primary)',
                fontSize: { xs: '0.9rem', sm: '1rem' }
              }}>
                {jobDetails.type}
              </Typography>
            </Box>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 1.5, 
            mb: 2.5 
          }}>
                            {currentUser && jobDetails.postedBy === currentUser ? (
              // Job owner buttons
              <>
                <Button
                  variant="contained"
                  onClick={() => onDeleteJob && onDeleteJob(jobDetails.id)}
                  sx={{
                    background: 'var(--error)',
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: '8px',
                    px: { xs: 3, sm: 4 },
                    py: 1.25,
                    '&:hover': { 
                      background: '#b71c1c',
                      transform: 'translateY(-1px)',
                      boxShadow: 'var(--shadow-md)'
                    }
                  }}
                >
                  Delete Job
                </Button>
                <Button
                  variant="contained"
                  onClick={() => onCloseJob && onCloseJob(jobDetails.id)}
                  sx={{
                    background: 'var(--primary)',
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: '8px',
                    px: { xs: 3, sm: 4 },
                    py: 1.25,
                    '&:hover': { 
                      background: 'var(--accent)',
                      transform: 'translateY(-1px)',
                      boxShadow: 'var(--shadow-md)'
                    }
                  }}
                >
                  Close Job
                </Button>
              </>
            ) : (
              // Regular user buttons
              <>
                <Button
                  variant="contained"
                  onClick={() => {
                                  if (jobDetails.jobLink) {
                window.open(jobDetails.jobLink, '_blank', 'noopener,noreferrer');
                    } else {
                      alert('No job link available');
                    }
                  }}
                  sx={{
                    background: 'var(--primary)',
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: '8px',
                    px: { xs: 3, sm: 4 },
                    py: 1.25,
                    '&:hover': { 
                      background: 'var(--accent)',
                      transform: 'translateY(-1px)',
                      boxShadow: 'var(--shadow-md)'
                    }
                  }}
                >
                  Apply Now
                </Button>
                <Button
                  variant="contained"
                  sx={{
                    background: 'var(--accent)',
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: '8px',
                    px: { xs: 3, sm: 4 },
                    py: 1.25,
                    '&:hover': { 
                      background: 'var(--hover)',
                      transform: 'translateY(-1px)',
                      boxShadow: 'var(--shadow-md)'
                    }
                  }}
                >
                  Message to Recruiter
                </Button>
              </>
            )}
          </Box>

          {/* Description Section */}
          <Box sx={{ mb: 2.5 }}>
            <Typography variant="h6" sx={{ 
              fontWeight: 700, 
              mb: 1,
              color: 'var(--text-primary)',
              fontSize: { xs: '1.1rem', sm: '1.25rem' }
            }}>
              Description
            </Typography>
            <Typography variant="body1" sx={{ 
              lineHeight: 1.6, 
              color: 'var(--text-primary)',
              fontSize: { xs: '0.9rem', sm: '1rem' }
            }}>
              {jobDetails.description}
            </Typography>
          </Box>

          {/* Attached Files Section */}
                        {jobDetails.files && jobDetails.files.length > 0 && (
            <Box>
              <Typography variant="h6" sx={{ 
                fontWeight: 700, 
                mb: 1,
                color: 'var(--text-primary)',
                fontSize: { xs: '1.1rem', sm: '1.25rem' }
              }}>
                Attached Files
              </Typography>
              <Box sx={{ 
                display: 'flex', 
                gap: { xs: 1.5, sm: 2 }, 
                flexWrap: 'wrap' 
              }}>
                {jobDetails.files.map((file: any, idx: number) => (
                  <Box key={idx} sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    minWidth: 80,
                    p: 1,
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'white',
                    transition: 'all var(--transition-fast)',
                    '&:hover': {
                      boxShadow: 'var(--shadow-sm)',
                      transform: 'translateY(-2px)'
                    }
                  }}>
                    <Box
                      sx={{ 
                        cursor: 'pointer', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center' 
                      }}
                      onClick={() => {
                        const url = URL.createObjectURL(file);
                        window.open(url, '_blank', 'noopener,noreferrer');
                        setTimeout(() => URL.revokeObjectURL(url), 1000 * 60);
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Open ${file.name}`}
                    >
                      <PictureAsPdfIcon sx={{ fontSize: 40, color: 'var(--error)' }} />
                    </Box>
                    <Typography variant="caption" sx={{ 
                      mt: 1, 
                      textAlign: 'center', 
                      wordBreak: 'break-all',
                      color: 'var(--text-primary)',
                      fontSize: '0.75rem'
                    }}>
                      {file.name}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      {/* Report Modal */}
      <ReportModal
        open={reportModalOpen}
        onClose={handleCloseReportModal}
        onSubmit={handleReportSubmit}
        messageId={selectedJob?.id}
      />
    </Box>
  );
});

JobDetails.displayName = 'JobDetails';

export default JobDetails; 