'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Box,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  IconButton,
  Typography,
  Collapse,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Chip,
  InputAdornment,
  InputBase,
  CircularProgress,
} from '@mui/material';
import {
  Search,
  FilterList,
  Message,
  Email,
  LinkedIn,
  ExpandMore,
  ExpandLess,
  PeopleOutline,
} from '@mui/icons-material';
import { getUsers, User } from '@/services/users';
import LoadingOverlay from '@/components/UI/LoadingOverlay';
import ErrorOverlay from '@/components/UI/ErrorOverlay';
import ProfileModal from '@/components/shared/ProfileModal';

// Helper function to generate avatar initials
const getAvatarInitials = (firstName?: string, lastName?: string): string => {
  const firstInitial = firstName ? firstName.charAt(0).toUpperCase() : '';
  const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : '';
  return `${firstInitial}${lastInitial}` || '?';
};

// Helper function to get user's full name
const getFullName = (user: User): string => {
  const { firstName, middleName, lastName } = user.profile;
  const parts = [firstName, middleName, lastName].filter(Boolean);
  return parts.join(' ') || 'N/A';
};

// Helper function to get user's location
const getUserLocation = (user: User): string => {
  // First check if user has location in profile
  if (user.profile.location) {
    const { city, state, country } = user.profile.location;
    return [city, state, country].filter(Boolean).join(', ') || 'Not specified';
  }
  
  // Fallback to first professional experience location
  if (user.profile.professional && user.profile.professional.length > 0) {
    const { city, state, country } = user.profile.professional[0].location;
    return [city, state, country].filter(Boolean).join(', ') || 'Not specified';
  }
  
  return 'Not specified';
};

// Helper function to get user's batch
const getUserBatch = (user: User): string => {
  return user.profile?.collegeEducation?.batch || 'N/A';
};

// Helper function to get user's branch
const getUserBranch = (user: User): string => {
  return user.profile?.collegeEducation?.fieldOfStudy || 'N/A';
};

// Helper function to get user's passing year
const getUserPassingYear = (user: User): string => {
  return user.profile?.collegeEducation?.endYear?.toString() || 'N/A';
};

// Helper function to generate avatar color
const getAvatarColor = (name: string): string => {
  const colors = [
    '#330536', '#ad5db9', '#32a852', '#d14545', '#9330a1',
    '#1976d2', '#388e3c', '#f57c00', '#7b1fa2', '#c2185b'
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

export default function PeoplePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Modal state management
  const [openModal, setOpenModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Search and filter states (disabled for now)
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    batch: '',
    branch: '',
    location: '',
  });

  const observer = useRef<IntersectionObserver>();
  const lastUserElementRef = useCallback((node: HTMLTableRowElement) => {
    if (loadingMore) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadMoreUsers();
      }
    });
    if (node) observer.current.observe(node);
  }, [loadingMore, hasMore]);

  const loadUsers = async (page: number = 1, append: boolean = false) => {
    try {
      setError(null);
      const response = await getUsers(page, 10);
      
      if (response.data.users.length === 0 && page === 1) {
        setError('No users found');
        setUsers([]);
        return;
      }
      
      if (append) {
        setUsers(prev => [...prev, ...response.data.users]);
      } else {
        setUsers(response.data.users);
      }
      
      setHasMore(!!response.pagination.next);
      setCurrentPage(page);
    } catch (err: any) {
      console.error('Error loading users:', err);
      setError(err.message || 'Failed to load users');
      if (!append) {
        setUsers([]);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMoreUsers = () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    loadUsers(currentPage + 1, true);
  };

  useEffect(() => {
    loadUsers(1, false);
  }, []);

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      batch: '',
      branch: '',
      location: '',
    });
  };

  const handleSendDM = (userId: string) => {
    console.log('Send DM to user:', userId);
    // TODO: Implement DM functionality
  };

  const handleSendEmail = (user: User) => {
    console.log('Send email to user:', user.email);
    // TODO: Implement email functionality
  };

  const handleLinkedIn = (userId: string) => {
    console.log('Open LinkedIn for user:', userId);
    // TODO: Implement LinkedIn functionality
  };

  // Handle URL state changes
  useEffect(() => {
    const userId = searchParams.get('userId');
    if (userId) {
      setSelectedUserId(userId);
      setOpenModal(true);
    } else {
      setOpenModal(false);
      setSelectedUserId(null);
    }
  }, [searchParams]);

  const handleUserNameClick = (userId: string) => {
    setSelectedUserId(userId);
    setOpenModal(true);
    router.push(`/auth/people?userId=${userId}`, { scroll: false });
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedUserId(null);
    router.push('/auth/people', { scroll: false });
  };

  if (loading) {
    return (
      <Box sx={{ 
        p: 0, 
        width: '100%', 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column', 
        backgroundColor: 'var(--background)',
        overflow: 'hidden',
        position: 'relative'
      }}>
        <LoadingOverlay message="Loading people..." />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ 
        p: 0, 
        width: '100%', 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column', 
        backgroundColor: 'var(--background)',
        overflow: 'hidden',
        position: 'relative'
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
              <PeopleOutline 
                sx={{ 
                  fontSize: 40, 
                  color: '#d32f2f' 
                }} 
              />
            </Box>
          }
        />
      </Box>
    );
  }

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
          People
        </Typography>
      </Box>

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
            Search people
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <InputBase
                placeholder="Search people by name or location..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                disabled
                sx={{ 
                  px: 2, 
                  py: 1, 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  flex: 1, 
                  fontWeight: 500, 
                  backgroundColor: '#f5f5f5',
                  color: '#999',
                  cursor: 'not-allowed',
                  '& input': {
                    fontSize: { xs: '0.9rem', sm: '1rem' }
                  }
                }}
                startAdornment={<Search sx={{ color: '#ccc', mr: 1 }} />}
              />
            </Box>
            <IconButton 
              onClick={() => setShowFilters(f => !f)}
              disabled
              sx={{ 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                p: 1,
                color: '#ccc',
                cursor: 'not-allowed',
                '&:hover': { 
                  backgroundColor: 'transparent'
                }
              }}
            >
              <FilterList />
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
              placeholder="Batch"
              value={filters.batch}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('batch', e.target.value)}
              disabled
              sx={{ 
                px: 2, 
                py: 1, 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                minWidth: { xs: 150, sm: 200 }, 
                fontWeight: 500, 
                backgroundColor: '#f5f5f5',
                color: '#999',
                cursor: 'not-allowed',
                '& input': {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' }
                }
              }}
            />
            <InputBase
              placeholder="Branch"
              value={filters.branch}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('branch', e.target.value)}
              disabled
              sx={{ 
                px: 2, 
                py: 1, 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                minWidth: { xs: 150, sm: 200 }, 
                fontWeight: 500, 
                backgroundColor: '#f5f5f5',
                color: '#999',
                cursor: 'not-allowed',
                '& input': {
                  fontSize: { xs: '0.8rem', sm: '0.9rem' }
                }
              }}
            />
            <InputBase
              placeholder="Location"
              value={filters.location}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('location', e.target.value)}
              disabled
              sx={{ 
                px: 2, 
                py: 1, 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                minWidth: { xs: 150, sm: 200 }, 
                fontWeight: 500, 
                backgroundColor: '#f5f5f5',
                color: '#999',
                cursor: 'not-allowed',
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
                onClick={clearFilters}
                disabled
                sx={{ 
                  borderColor: '#ccc', 
                  color: '#ccc',
                  textTransform: 'none', 
                  fontWeight: 600, 
                  borderRadius: '8px',
                  px: { xs: 2, sm: 3 },
                  py: 0.75,
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  cursor: 'not-allowed',
                  '&:hover': { 
                    backgroundColor: 'transparent'
                  }
                }}
              >
                Clear
              </Button>
              <Button 
                variant="contained" 
                disabled
                sx={{ 
                  background: '#ccc', 
                  textTransform: 'none', 
                  fontWeight: 600, 
                  borderRadius: '8px',
                  px: { xs: 2, sm: 3 },
                  py: 0.75,
                  fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  cursor: 'not-allowed',
                  '&:hover': { 
                    background: '#ccc'
                  }
                }}
              >
                Apply
              </Button>
            </Box>
          </Box>
        </Collapse>
      </Box>

      {/* Main Content */}
      <Box sx={{ 
        flex: 1, 
        overflowY: 'auto', 
        backgroundColor: 'white',
        position: 'relative'
      }}>
        {/* Results Count */}
        <Box sx={{ 
          px: { xs: 2, sm: 3 }, 
          py: 2
        }}>
          <Typography variant="body2" sx={{ 
            color: 'var(--text-primary)',
            opacity: 0.7,
            fontSize: { xs: '0.8rem', sm: '0.9rem' }
          }}>
            {users.length} people found
          </Typography>
        </Box>

        {/* People Table */}
        <Box sx={{ px: { xs: 2, sm: 3 } }}>
          <TableContainer component={Paper} sx={{ 
            boxShadow: 'none',
            border: 'none',
            overflow: 'hidden',
            width: '100%'
          }}>
            <Table sx={{ 
              tableLayout: 'fixed',
              width: '100%',
              minWidth: 0
            }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'var(--primary)' }}>
                  <TableCell 
                    title="Full Name"
                    sx={{ 
                      color: 'var(--text-on-dark)', 
                      fontWeight: 'bold',
                      fontSize: { xs: '0.8rem', sm: '0.9rem' },
                      width: '25%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'left',
                      padding: { xs: '8px 4px', sm: '12px 8px' }
                    }}
                  >
                    Full Name
                  </TableCell>
                  <TableCell 
                    title="Batch"
                    sx={{ 
                      color: 'var(--text-on-dark)', 
                      fontWeight: 'bold',
                      fontSize: { xs: '0.8rem', sm: '0.9rem' },
                      width: '12%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'center',
                      padding: { xs: '8px 4px', sm: '12px 8px' }
                    }}
                  >
                    Batch
                  </TableCell>
                  <TableCell 
                    title="Branch"
                    sx={{ 
                      color: 'var(--text-on-dark)', 
                      fontWeight: 'bold',
                      fontSize: { xs: '0.8rem', sm: '0.9rem' },
                      width: '20%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'left',
                      padding: { xs: '8px 4px', sm: '12px 8px' }
                    }}
                  >
                    Branch
                  </TableCell>
                  <TableCell 
                    title="Passing Year"
                    sx={{ 
                      color: 'var(--text-on-dark)', 
                      fontWeight: 'bold',
                      fontSize: { xs: '0.8rem', sm: '0.9rem' },
                      width: '12%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'center',
                      padding: { xs: '8px 4px', sm: '12px 8px' }
                    }}
                  >
                    Passing Year
                  </TableCell>
                  <TableCell 
                    title="Location"
                    sx={{ 
                      color: 'var(--text-on-dark)', 
                      fontWeight: 'bold',
                      fontSize: { xs: '0.8rem', sm: '0.9rem' },
                      width: '20%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'left',
                      padding: { xs: '8px 4px', sm: '12px 8px' }
                    }}
                  >
                    Location
                  </TableCell>
                  <TableCell 
                    title="Actions"
                    sx={{ 
                      color: 'var(--text-on-dark)', 
                      fontWeight: 'bold',
                      fontSize: { xs: '0.8rem', sm: '0.9rem' },
                      width: '11%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      textAlign: 'center',
                      padding: { xs: '8px 4px', sm: '12px 8px' }
                    }}
                  >
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                                 {users.map((user, index) => {
                   const isLast = index === users.length - 1;
                   const fullName = getFullName(user);
                   const location = getUserLocation(user);
                   const avatarColor = getAvatarColor(fullName);
                   const avatarInitials = getAvatarInitials(user.profile?.firstName, user.profile?.lastName);
                  
                  return (
                    <TableRow 
                      key={user._id} 
                      ref={isLast ? lastUserElementRef : null}
                      hover 
                      sx={{
                        '&:hover': { 
                          background: 'rgba(173, 93, 185, 0.04)',
                          transform: 'translateX(2px)'
                        },
                        transition: 'all var(--transition-fast)'
                      }}
                    >
                      <TableCell sx={{ 
                        overflow: 'hidden',
                        textAlign: 'left',
                        padding: { xs: '8px 4px', sm: '12px 8px' },
                        verticalAlign: 'middle'
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
                          <Avatar 
                            sx={{
                              width: { xs: 40, sm: 50 },
                              height: { xs: 40, sm: 50 },
                              flexShrink: 0,
                              backgroundColor: avatarColor,
                              color: 'white',
                              fontWeight: 600
                            }}
                          >
                            {avatarInitials}
                          </Avatar>
                                                     <Typography 
                             variant="body1" 
                             title={fullName}
                             onClick={() => handleUserNameClick(user._id)}
                             sx={{ 
                               fontWeight: 600,
                               color: 'var(--text-primary)',
                               fontSize: { xs: '0.9rem', sm: '1rem' },
                               overflow: 'hidden',
                               textOverflow: 'ellipsis',
                               whiteSpace: 'nowrap',
                               minWidth: 0,
                               flex: 1,
                               cursor: 'pointer',
                               textDecoration: 'none',
                               '&:hover': {
                                 textDecoration: 'underline',
                                 color: 'var(--accent)'
                               }
                             }}
                           >
                             {fullName}
                           </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ 
                        overflow: 'hidden',
                        textAlign: 'center',
                        padding: { xs: '8px 4px', sm: '12px 8px' },
                        verticalAlign: 'middle'
                      }}>
                        <Chip 
                          label={getUserBatch(user)} 
                          size="small" 
                          title={getUserBatch(user)}
                          sx={{ 
                            backgroundColor: 'rgba(173, 93, 185, 0.15)',
                            color: 'var(--accent)',
                            border: '1px solid rgba(173, 93, 185, 0.2)',
                            fontWeight: 600,
                            maxWidth: '100%'
                          }} 
                        />
                      </TableCell>
                      <TableCell sx={{ 
                        overflow: 'hidden',
                        textAlign: 'left',
                        padding: { xs: '8px 4px', sm: '12px 8px' },
                        verticalAlign: 'middle'
                      }}>
                        <Typography 
                          variant="body2" 
                          title={getUserBranch(user)}
                          sx={{ 
                            color: 'var(--text-primary)',
                            fontSize: { xs: '0.8rem', sm: '0.9rem' },
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {getUserBranch(user)}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ 
                        overflow: 'hidden',
                        textAlign: 'center',
                        padding: { xs: '8px 4px', sm: '12px 8px' },
                        verticalAlign: 'middle'
                      }}>
                        <Typography 
                          variant="body2" 
                          title={getUserPassingYear(user)}
                          sx={{ 
                            color: 'var(--text-primary)',
                            fontSize: { xs: '0.8rem', sm: '0.9rem' },
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {getUserPassingYear(user)}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ 
                        overflow: 'hidden',
                        textAlign: 'left',
                        padding: { xs: '8px 4px', sm: '12px 8px' },
                        verticalAlign: 'middle'
                      }}>
                        <Typography 
                          variant="body2" 
                          title={location}
                          sx={{ 
                            color: 'var(--text-primary)',
                            fontSize: { xs: '0.8rem', sm: '0.9rem' },
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {location}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ 
                        overflow: 'hidden',
                        textAlign: 'center',
                        padding: { xs: '8px 4px', sm: '12px 8px' },
                        verticalAlign: 'middle'
                      }}>
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          <IconButton
                            size="small"
                            onClick={() => handleSendDM(user._id)}
                            sx={{ 
                              color: 'var(--primary)',
                              '&:hover': { 
                                color: 'var(--accent)',
                                backgroundColor: 'rgba(173, 93, 185, 0.1)'
                              }
                            }}
                            title="Send DM"
                          >
                            <Message />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleSendEmail(user)}
                            sx={{ 
                              color: '#1976d2',
                              '&:hover': { 
                                color: '#1565c0',
                                backgroundColor: 'rgba(25, 118, 210, 0.1)'
                              }
                            }}
                            title="Send Email"
                          >
                            <Email />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleLinkedIn(user._id)}
                            sx={{ 
                              color: '#0077b5',
                              '&:hover': { 
                                color: '#005885',
                                backgroundColor: 'rgba(0, 119, 181, 0.1)'
                              }
                            }}
                            title="View LinkedIn"
                          >
                            <LinkedIn />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Loading More Indicator */}
        {loadingMore && (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            py: 3 
          }}>
            <CircularProgress size={24} sx={{ color: 'var(--primary)' }} />
            <Typography sx={{ 
              ml: 2, 
              color: 'var(--text-secondary)',
              fontSize: '0.9rem'
            }}>
              Loading more people...
            </Typography>
          </Box>
        )}
      </Box>
      
      {/* Profile Modal */}
      {selectedUserId && (
        <ProfileModal
          open={openModal}
          onClose={handleCloseModal}
          userId={selectedUserId}
        />
      )}
    </Box>
  );
} 