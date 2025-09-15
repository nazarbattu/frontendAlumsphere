'use client'

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemButton,
  Avatar,
  Box,
  Typography,
  Button,
  InputAdornment,
  CircularProgress,
  Chip,
  IconButton
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

// Mock data for available people - replace with actual API call
const mockPeople = [
  {
    id: '1',
    name: 'Sarah Wilson',
    email: 'sarah.wilson@example.com',
    avatar: null,
    company: 'Tech Corp',
    position: 'Software Engineer'
  },
  {
    id: '2',
    name: 'Michael Chen',
    email: 'michael.chen@example.com',
    avatar: null,
    company: 'Design Studio',
    position: 'UX Designer'
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@example.com',
    avatar: null,
    company: 'Marketing Inc',
    position: 'Marketing Manager'
  },
  {
    id: '4',
    name: 'David Kim',
    email: 'david.kim@example.com',
    avatar: null,
    company: 'Finance Group',
    position: 'Financial Analyst'
  },
  {
    id: '5',
    name: 'Lisa Thompson',
    email: 'lisa.thompson@example.com',
    avatar: null,
    company: 'Consulting Firm',
    position: 'Senior Consultant'
  },
  {
    id: '6',
    name: 'James Anderson',
    email: 'james.anderson@example.com',
    avatar: null,
    company: 'StartupXYZ',
    position: 'Product Manager'
  },
  {
    id: '7',
    name: 'Maria Garcia',
    email: 'maria.garcia@example.com',
    avatar: null,
    company: 'Healthcare Co',
    position: 'Data Scientist'
  },
  {
    id: '8',
    name: 'Robert Taylor',
    email: 'robert.taylor@example.com',
    avatar: null,
    company: 'Education Tech',
    position: 'Engineering Lead'
  }
];

interface Person {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  company: string;
  position: string;
}

interface DirectMessageModalProps {
  open: boolean;
  onClose: () => void;
  onStartConversation: (person: Person) => void;
}

const DirectMessageModal: React.FC<DirectMessageModalProps> = ({
  open,
  onClose,
  onStartConversation
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [filteredPeople, setFilteredPeople] = useState<Person[]>(mockPeople);
  const [isLoading, setIsLoading] = useState(false);

  // Filter people based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredPeople(mockPeople);
      return;
    }

    const filtered = mockPeople.filter(person =>
      person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.position.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredPeople(filtered);
  }, [searchQuery]);

  const handlePersonSelect = (person: Person) => {
    setSelectedPerson(person);
  };

  const handleStartConversation = async () => {
    if (!selectedPerson) return;

    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    onStartConversation(selectedPerson);
    setIsLoading(false);
    onClose();
    setSelectedPerson(null);
    setSearchQuery('');
  };

  const handleClose = () => {
    onClose();
    setSelectedPerson(null);
    setSearchQuery('');
  };


  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: '#2a2a2a',
          borderRadius: 3,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          minHeight: '500px'
        }
      }}
    >
      <DialogTitle sx={{ 
        bgcolor: '#2a2a2a', 
        borderBottom: '1px solid #333',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: 2
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PersonAddIcon sx={{ color: '#ffffff', fontSize: '1.5rem' }} />
          <Typography variant="h6" sx={{ 
            fontWeight: 600, 
            color: '#e0e0e0',
            fontSize: '1.25rem'
          }}>
            Start a Direct Message
          </Typography>
        </Box>
        <IconButton 
          onClick={handleClose}
          sx={{ 
            color: '#888',
            '&:hover': { 
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              color: '#e0e0e0'
            }
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3, bgcolor: '#2a2a2a' }}>
        {/* Search Bar */}
        <TextField
          fullWidth
          placeholder="Search people by name, email, or company..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#888' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            mb: 3,
            '& .MuiOutlinedInput-root': {
              bgcolor: '#1a1a1a',
              borderRadius: 2,
              '& fieldset': {
                borderColor: '#444',
              },
              '&:hover fieldset': {
                borderColor: '#4c064c',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#4c064c',
              },
            },
            '& .MuiInputBase-input': {
              color: '#e0e0e0',
              fontSize: '0.95rem',
              py: 1.5
            },
            '& .MuiInputBase-input::placeholder': {
              color: '#888',
              opacity: 1
            }
          }}
        />

        {/* Selected Person Display */}
        {selectedPerson && (
          <Box sx={{ 
            mb: 2, 
            p: 2, 
            bgcolor: 'rgba(76, 6, 76, 0.1)', 
            borderRadius: 2,
            border: '1px solid rgba(76, 6, 76, 0.3)'
          }}>
            <Typography variant="body2" sx={{ 
              color: '#fff', 
              fontWeight: 600, 
              mb: 1 
            }}>
              Selected
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ 
                width: 40, 
                height: 40, 
                bgcolor: '#4c064c',
                color: '#fff',
                fontWeight: 600
              }}>
                {selectedPerson.name[0]}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ 
                  color: '#e0e0e0', 
                  fontWeight: 600,
                  fontSize: '0.95rem'
                }}>
                  {selectedPerson.name}
                </Typography>
                <Typography sx={{ 
                  color: '#888', 
                  fontSize: '0.8rem'
                }}>
                  {selectedPerson.position} at {selectedPerson.company}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}

        {/* People List */}
        <Box sx={{ 
          maxHeight: '300px', 
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            bgcolor: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '3px',
            '&:hover': {
              bgcolor: 'rgba(255, 255, 255, 0.3)',
            }
          }
        }}>
          {filteredPeople.length === 0 ? (
            <Box sx={{ 
              textAlign: 'center', 
              py: 4,
              color: '#888'
            }}>
              <Typography variant="body2">
                No people found matching "{searchQuery}"
              </Typography>
            </Box>
          ) : (
            <List sx={{ py: 0 }}>
              {filteredPeople.map((person) => (
                <ListItem key={person.id} disablePadding>
                  <ListItemButton
                    selected={selectedPerson?.id === person.id}
                    onClick={() => handlePersonSelect(person)}
                    sx={{
                      py: 1.5,
                      px: 2,
                      borderRadius: 2,
                      mb: 0.5,
                      transition: 'all 0.2s ease',
                      '&.Mui-selected': {
                        bgcolor: 'rgba(76, 6, 76, 0.2)',
                        border: '1px solid rgba(76, 6, 76, 0.4)',
                        '&:hover': {
                          bgcolor: 'rgba(76, 6, 76, 0.3)',
                        }
                      },
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.05)',
                      }
                    }}
                  >
                    <ListItemAvatar sx={{ minWidth: 'auto', mr: 2 }}>
                      <Box sx={{ position: 'relative' }}>
                        <Avatar sx={{ 
                          width: 40, 
                          height: 40, 
                          bgcolor: '#4c064c',
                          color: '#fff',
                          fontWeight: 600
                        }}>
                          {person.name[0]}
                        </Avatar>
                      </Box>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography sx={{ 
                          color: '#e0e0e0',
                          fontWeight: 600,
                          fontSize: '0.95rem'
                        }}>
                          {person.name}
                        </Typography>
                      }
                      secondary={
                        <Box>
                          <Typography sx={{ 
                            color: '#888',
                            fontSize: '0.8rem',
                            mb: 0.5
                          }}>
                            {person.position} at {person.company}
                          </Typography>
                          <Typography sx={{ 
                            color: '#666',
                            fontSize: '0.75rem'
                          }}>
                            {person.email}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ 
        p: 3, 
        bgcolor: '#2a2a2a',
        borderTop: '1px solid #333',
        gap: 1
      }}>
        <Button 
          onClick={handleClose}
          sx={{ 
            color: '#888',
            '&:hover': { 
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              color: '#e0e0e0'
            }
          }}
        >
          Cancel
        </Button>
        <Button 
          onClick={handleStartConversation}
          disabled={!selectedPerson || isLoading}
          variant="contained"
          sx={{ 
            bgcolor: '#4c064c',
            '&:hover': { bgcolor: '#3a054a' },
            '&:disabled': { 
              bgcolor: '#444',
              color: '#666'
            },
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            px: 3
          }}
        >
          {isLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={16} sx={{ color: '#fff' }} />
              Starting...
            </Box>
          ) : (
            'Start Conversation'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DirectMessageModal;
