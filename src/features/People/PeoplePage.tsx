'use client'

import React, { useState, useMemo } from 'react';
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
} from '@mui/material';
import {
  Search,
  FilterList,
  Message,
  Email,
  LinkedIn,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';

// Mock data for people
const mockPeople = [
  {
    id: 1,
    fullName: 'John Doe',
    photo: 'https://via.placeholder.com/40x40/330536/ffffff?text=JD',
    batch: '2020',
    branch: 'Computer Science',
    passingYear: '2024',
    location: 'New York, USA',
  },
  {
    id: 2,
    fullName: 'Jane Smith',
    photo: 'https://via.placeholder.com/40x40/ad5db9/ffffff?text=JS',
    batch: '2019',
    branch: 'Electrical Engineering',
    passingYear: '2023',
    location: 'San Francisco, USA',
  },
  {
    id: 3,
    fullName: 'Mike Johnson',
    photo: 'https://via.placeholder.com/40x40/32a852/ffffff?text=MJ',
    batch: '2021',
    branch: 'Mechanical Engineering',
    passingYear: '2025',
    location: 'London, UK',
  },
  {
    id: 4,
    fullName: 'Sarah Wilson',
    photo: 'https://via.placeholder.com/40x40/d14545/ffffff?text=SW',
    batch: '2018',
    branch: 'Computer Science',
    passingYear: '2022',
    location: 'Toronto, Canada',
  },
  {
    id: 5,
    fullName: 'David Brown',
    photo: 'https://via.placeholder.com/40x40/9330a1/ffffff?text=DB',
    batch: '2020',
    branch: 'Civil Engineering',
    passingYear: '2024',
    location: 'Sydney, Australia',
  },
];

// Available batches and branches for filters
const batches = ['2018', '2019', '2020', '2021', '2022', '2023', '2024'];
const branches = [
  'Computer Science',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Information Technology',
];

export default function PeoplePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    batch: '',
    branch: '',
    location: '',
  });

  // Filter and search people
  const filteredPeople = useMemo(() => {
    return mockPeople.filter((person) => {
      const matchesSearch = person.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          person.location.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesBatch = !filters.batch || person.batch === filters.batch;
      const matchesBranch = !filters.branch || person.branch === filters.branch;
      const matchesLocation = !filters.location || 
                             person.location.toLowerCase().includes(filters.location.toLowerCase());

      return matchesSearch && matchesBatch && matchesBranch && matchesLocation;
    });
  }, [searchQuery, filters]);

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

  const handleSendDM = (personId: number) => {
    console.log('Send DM to person:', personId);
    // TODO: Implement DM functionality
  };

  const handleSendEmail = (personId: number) => {
    console.log('Send email to person:', personId);
    // TODO: Implement email functionality
  };

  const handleLinkedIn = (personId: number) => {
    console.log('Open LinkedIn for person:', personId);
    // TODO: Implement LinkedIn functionality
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
                startAdornment={<Search sx={{ color: 'var(--accent)', mr: 1 }} />}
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
              placeholder="Branch"
              value={filters.branch}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('branch', e.target.value)}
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
              placeholder="Location"
              value={filters.location}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange('location', e.target.value)}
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
                onClick={clearFilters}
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
                onClick={() => {}} // Filters are applied automatically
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

      {/* Main Content */}
      <Box sx={{ 
        flex: 1, 
        overflowY: 'auto', 
        backgroundColor: 'white'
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
             {filteredPeople.length} people found
           </Typography>
         </Box>

                 {/* People Table */}
         {filteredPeople.length === 0 ? (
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
               No people found matching your criteria
             </Typography>
           </Box>
         ) : (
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
                {filteredPeople.map((person) => (
                  <TableRow key={person.id} hover sx={{
                    '&:hover': { 
                      background: 'rgba(173, 93, 185, 0.04)',
                      transform: 'translateX(2px)'
                    },
                    transition: 'all var(--transition-fast)'
                  }}>
                                         <TableCell sx={{ 
                       overflow: 'hidden',
                       textAlign: 'left',
                       padding: { xs: '8px 4px', sm: '12px 8px' },
                       verticalAlign: 'middle'
                     }}>
                       <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
                         <Avatar src={person.photo} alt={person.fullName} sx={{
                           width: { xs: 40, sm: 50 },
                           height: { xs: 40, sm: 50 },
                           flexShrink: 0
                         }} />
                         <Typography 
                           variant="body1" 
                           title={person.fullName}
                           sx={{ 
                             fontWeight: 600,
                             color: 'var(--text-primary)',
                             fontSize: { xs: '0.9rem', sm: '1rem' },
                             overflow: 'hidden',
                             textOverflow: 'ellipsis',
                             whiteSpace: 'nowrap',
                             minWidth: 0,
                             flex: 1
                           }}
                         >
                           {person.fullName}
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
                         label={person.batch} 
                         size="small" 
                         title={person.batch}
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
                         title={person.branch}
                         sx={{ 
                           color: 'var(--text-primary)',
                           fontSize: { xs: '0.8rem', sm: '0.9rem' },
                           overflow: 'hidden',
                           textOverflow: 'ellipsis',
                           whiteSpace: 'nowrap'
                         }}
                       >
                         {person.branch}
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
                         title={person.passingYear}
                         sx={{ 
                           color: 'var(--text-primary)',
                           fontSize: { xs: '0.8rem', sm: '0.9rem' },
                           overflow: 'hidden',
                           textOverflow: 'ellipsis',
                           whiteSpace: 'nowrap'
                         }}
                       >
                         {person.passingYear}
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
                         title={person.location}
                         sx={{ 
                           color: 'var(--text-primary)',
                           fontSize: { xs: '0.8rem', sm: '0.9rem' },
                           overflow: 'hidden',
                           textOverflow: 'ellipsis',
                           whiteSpace: 'nowrap'
                         }}
                       >
                         {person.location}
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
                           onClick={() => handleSendDM(person.id)}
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
                           onClick={() => handleSendEmail(person.id)}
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
                           onClick={() => handleLinkedIn(person.id)}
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
                ))}
              </TableBody>
            </Table>
          </TableContainer>
            </Box>
          )}
        </Box>
      </Box>
    );
} 