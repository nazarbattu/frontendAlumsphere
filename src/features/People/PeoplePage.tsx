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
import { getCollegeUsers, getBatches, getFieldOfStudyOptions, CollegeUser } from '@/services/users';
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
const getFullName = (user: CollegeUser): string => {
  const { firstName, middleName, lastName } = user;
  const parts = [firstName, middleName, lastName].filter(Boolean);
  return parts.join(' ') || 'N/A';
};

// Helper function to get user's location
const getUserLocation = (user: CollegeUser): string => {
  return user.currentLocation || 'Not specified';
};

// Helper function to get user's batch
const getUserBatch = (user: CollegeUser): string => {
  return user.batch || 'N/A';
};

// Helper function to get user's branch
const getUserBranch = (user: CollegeUser): string => {
  return user.fieldOfStudy || 'N/A';
};

// Helper function to get user's passing year
const getUserPassingYear = (user: CollegeUser): string => {
  return user.endYear || 'N/A';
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
  
  const [users, setUsers] = useState<CollegeUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    batch: '',
    branch: '',
  });
  
  // Filter options
  const [batchOptions, setBatchOptions] = useState<string[]>([]);
  const [branchOptions, setBranchOptions] = useState<string[]>([]);
  const [loadingFilters, setLoadingFilters] = useState(false);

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

  const loadUsers = async (page: number = 0, append: boolean = false) => {
    try {
      setError(null);
      const response = await getCollegeUsers(page, 10, searchQuery, filters.batch, filters.branch);
      
      if (response.data.users.length === 0 && page === 0) {
        setError('No users found');
        setUsers([]);
        return;
      }
      
      if (append) {
        setUsers(prev => [...prev, ...response.data.users]);
      } else {
        setUsers(response.data.users);
      }
      
      setHasMore(response.data.hasNext);
      setTotalElements(response.data.totalElements);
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

  // Load filter options
  const loadFilterOptions = async () => {
    setLoadingFilters(true);
    try {
      const [batchesResponse, branchesResponse] = await Promise.all([
        getBatches(),
        getFieldOfStudyOptions()
      ]);
      
      setBatchOptions(batchesResponse.data.options);
      setBranchOptions(branchesResponse.data.options);
    } catch (err: any) {
      console.error('Error loading filter options:', err);
    } finally {
      setLoadingFilters(false);
    }
  };

  // Load users when filters change
  const applyFilters = () => {
    setCurrentPage(0);
    loadUsers(0, false);
  };

// Initial load - sequential
useEffect(() => {
  const init = async () => {
  try {
      // First load users
      await loadUsers(0, false);

      // Then load filter options
      await loadFilterOptions();
    } catch (err) {
      console.error("Error during initial load:", err);
    }
  };

  init();
}, []); // run only once on mount

// Track if initial load is complete to prevent duplicate calls
const [initialLoadComplete, setInitialLoadComplete] = useState(false);

// Update initial load complete flag
useEffect(() => {
  if (!loading && !error) {
    setInitialLoadComplete(true);
  }
}, [loading, error]);

// Reload users when search query or filters change (only after initial load)
useEffect(() => {
  // Only run if initial load is complete and there are actual changes
  if (!initialLoadComplete) return;
  
  const timeoutId = setTimeout(() => {
    applyFilters();
  }, 500); // Debounce search
  return () => clearTimeout(timeoutId);
}, [searchQuery, filters.batch, filters.branch, initialLoadComplete]);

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
    });
    setSearchQuery('');
  };

  const handleSendDM = (userId: string) => {
    console.log('Send DM to user:', userId);
    // TODO: Implement DM functionality
  };

  const handleSendEmail = (user: CollegeUser) => {
    console.log('Send email to user:', user.emailId);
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

  const handleUserNameClick = (userId: number) => {
    setSelectedUserId(userId.toString());
    setOpenModal(true);
    router.push(`/people?userId=${userId}`, { scroll: false });
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedUserId(null);
    router.push('/people', { scroll: false });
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

  // Don't show error overlay, show filters and error message instead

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
             color: '#333', 
             fontSize: { xs: '0.9rem', sm: '1rem' }, 
             pb: 0.5 
           }}>
             Search people
           </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <InputBase
                placeholder="Search people by name..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                 sx={{ 
                   px: 2, 
                   py: 1, 
                   border: '1px solid #ddd', 
                   borderRadius: '8px', 
                   flex: 1, 
                   fontWeight: 500, 
                   backgroundColor: 'white',
                   color: '#333',
                   '& input': {
                     fontSize: { xs: '0.9rem', sm: '1rem' },
                     color: '#333'
                   },
                   '& input::placeholder': {
                     color: '#999'
                   }
                 }}
                startAdornment={<Search sx={{ color: '#666', mr: 1 }} />}
              />
            </Box>
            <IconButton 
              onClick={() => setShowFilters(f => !f)}
              sx={{ 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                p: 1,
                color: 'var(--primary)',
                '&:hover': { 
                  backgroundColor: 'rgba(173, 93, 185, 0.1)'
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
               color: '#333', 
               fontSize: { xs: '0.9rem', sm: '1rem' } 
             }}>
               Filter by
             </Typography>
            <FormControl sx={{ minWidth: { xs: 150, sm: 200 } }}>
               <InputLabel sx={{ color: '#666' }}>Batch</InputLabel>
               <Select
                 value={filters.batch}
                 onChange={(e) => handleFilterChange('batch', e.target.value)}
                 label="Batch"
                 sx={{ 
                   color: '#333',
                   '& .MuiOutlinedInput-notchedOutline': {
                     borderColor: '#ddd',
                   },
                   '&:hover .MuiOutlinedInput-notchedOutline': {
                     borderColor: '#8e24aa',
                   },
                   '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                     borderColor: '#8e24aa',
                   },
                   '& .MuiSelect-select': {
                     color: '#333'
                   }
                 }}
              >
                <MenuItem value="">
                  <em>All Batches</em>
                </MenuItem>
                {batchOptions.map((batch) => (
                  <MenuItem key={batch} value={batch}>
                    {batch}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
             <FormControl sx={{ minWidth: { xs: 150, sm: 200 } }}>
               <InputLabel sx={{ color: '#666' }}>Branch</InputLabel>
               <Select
                 value={filters.branch}
                 onChange={(e) => handleFilterChange('branch', e.target.value)}
                 label="Branch"
                 sx={{ 
                   color: '#333',
                   '& .MuiOutlinedInput-notchedOutline': {
                     borderColor: '#ddd',
                   },
                   '&:hover .MuiOutlinedInput-notchedOutline': {
                     borderColor: '#8e24aa',
                   },
                   '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                     borderColor: '#8e24aa',
                   },
                   '& .MuiSelect-select': {
                     color: '#333'
                   }
                 }}
              >
                <MenuItem value="">
                  <em>All Branches</em>
                </MenuItem>
                {branchOptions.map((branch) => (
                  <MenuItem key={branch} value={branch}>
                    {branch}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box sx={{ 
              flex: 1, 
              display: 'flex', 
              justifyContent: 'flex-end', 
              gap: 1.5 
            }}>
               <Button 
                 variant="outlined"
                 onClick={clearFilters}
                 sx={{ 
                   borderColor: '#ddd', 
                   color: '#333',
                   textTransform: 'none', 
                   fontWeight: 600, 
                   borderRadius: '8px',
                   px: { xs: 2, sm: 3 },
                   py: 0.75,
                   fontSize: { xs: '0.9rem', sm: '1rem' },
                   '&:hover': { 
                     borderColor: '#8e24aa',
                     color: '#8e24aa',
                     backgroundColor: 'rgba(142, 36, 170, 0.05)'
                   }
                 }}
               >
                 Clear
               </Button>
               <Button 
                 variant="contained" 
                 onClick={applyFilters}
                 sx={{ 
                   background: '#8e24aa', 
                   textTransform: 'none', 
                   fontWeight: 600, 
                   borderRadius: '8px',
                   px: { xs: 2, sm: 3 },
                   py: 0.75,
                   fontSize: { xs: '0.9rem', sm: '1rem' },
                   '&:hover': { 
                     background: '#7b1fa2'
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
             color: '#666',
             fontSize: { xs: '0.9rem', sm: '1rem' },
             fontWeight: 500
           }}>
             {error ? '0' : totalElements} people found
           </Typography>
        </Box>

        {/* People Table or No Results Message */}
        <Box sx={{ px: { xs: 2, sm: 3 } }}>
          {users.length > 0 ? (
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
                   <TableRow sx={{ backgroundColor: '#8e24aa' }}>
                     <TableCell 
                       title="Full Name"
                       sx={{ 
                         color: 'white', 
                         fontWeight: 'bold',
                         fontSize: { xs: '0.9rem', sm: '1rem' },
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
                         color: 'white', 
                         fontWeight: 'bold',
                         fontSize: { xs: '0.9rem', sm: '1rem' },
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
                         color: 'white', 
                         fontWeight: 'bold',
                         fontSize: { xs: '0.9rem', sm: '1rem' },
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
                         color: 'white', 
                         fontWeight: 'bold',
                         fontSize: { xs: '0.9rem', sm: '1rem' },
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
                         color: 'white', 
                         fontWeight: 'bold',
                         fontSize: { xs: '0.9rem', sm: '1rem' },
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
                         color: 'white', 
                         fontWeight: 'bold',
                         fontSize: { xs: '0.9rem', sm: '1rem' },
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
                    const avatarInitials = getAvatarInitials(user.firstName, user.lastName);
                   
                    return (
                      <TableRow 
                        key={user.userId} 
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
                              onClick={() => handleUserNameClick(user.userId)}
                               sx={{ 
                                 fontWeight: 600,
                                 color: '#333',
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
                                   color: '#8e24aa'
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
                               backgroundColor: 'rgba(142, 36, 170, 0.15)',
                               color: '#8e24aa',
                               border: '1px solid rgba(142, 36, 170, 0.2)',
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
                               color: '#333',
                               fontSize: { xs: '0.9rem', sm: '1rem' },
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
                               color: '#333',
                               fontSize: { xs: '0.9rem', sm: '1rem' },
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
                               color: '#333',
                               fontSize: { xs: '0.9rem', sm: '1rem' },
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
                              onClick={() => handleSendDM(user.userId.toString())}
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
                              onClick={() => handleLinkedIn(user.userId.toString())}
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
          ) : (
            /* No Results Message */
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              py: 8,
              px: 4,
              textAlign: 'center'
            }}>
              <Box
                sx={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  bgcolor: error ? '#ffebee' : '#f5f5f5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 3,
                }}
              >
                <PeopleOutline 
                  sx={{ 
                    fontSize: 60, 
                    color: error ? '#d32f2f' : '#999'
                  }} 
                />
              </Box>
              
               <Typography variant="h5" sx={{ 
                 fontWeight: 600, 
                 color: '#333', 
                 mb: 2,
                 fontSize: { xs: '1.25rem', sm: '1.5rem' }
               }}>
                 {error ? 'Unable to load people' : 'No people found'}
               </Typography>
               
               <Typography variant="body1" sx={{ 
                 color: '#666', 
                 mb: 3,
                 maxWidth: 400,
                 lineHeight: 1.6
               }}>
                {error 
                  ? 'There was an error loading the people list. Please try again or check your connection.'
                  : 'No people match your current search criteria. Try adjusting your filters or search terms.'
                }
              </Typography>
              
              {error && (
                <Button 
                  variant="contained" 
                  onClick={() => {
                    setError(null);
                    loadUsers(0, false);
                  }}
                   sx={{ 
                     background: '#8e24aa',
                     textTransform: 'none',
                     fontWeight: 600,
                     px: 3,
                     py: 1,
                     '&:hover': { 
                       background: '#7b1fa2'
                     }
                   }}
                >
                  Try Again
                </Button>
              )}
              
              {!error && (searchQuery || filters.batch || filters.branch) && (
                <Button 
                  variant="outlined" 
                  onClick={clearFilters}
                   sx={{ 
                     borderColor: '#8e24aa',
                     color: '#8e24aa',
                     textTransform: 'none',
                     fontWeight: 600,
                     px: 3,
                     py: 1,
                     '&:hover': { 
                       borderColor: '#7b1fa2',
                       color: '#7b1fa2',
                       backgroundColor: 'rgba(142, 36, 170, 0.05)'
                     }
                   }}
                >
                  Clear Filters
                </Button>
              )}
            </Box>
          )}
        </Box>

        {/* Loading More Indicator */}
        {loadingMore && users.length > 0 && (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            py: 3 
          }}>
            <CircularProgress size={24} sx={{ color: '#8e24aa' }} />
             <Typography sx={{ 
               ml: 2, 
               color: '#666',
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