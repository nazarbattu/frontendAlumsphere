'use client'

import React, { useState } from 'react';
import { Box, Typography, Avatar, List, ListItem, ListItemAvatar, ListItemText, ListItemButton, Badge, IconButton, Tooltip, Switch, FormControlLabel, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Button, InputAdornment } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { DirectMessage, DMSidebarProps } from './DMTypes';

// Mock DM data - replace with actual data from backend later
const mockDirectMessages: DirectMessage[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    isOnline: true,
    lastSeen: undefined,
    lastMessage: 'Thanks Alice! Excited to be here.',
    lastMessageTime: '9:05 AM',
    unreadCount: 0,
    avatarUrl: undefined
  },
  {
    id: '2',
    name: 'Bob Smith',
    isOnline: false,
    lastSeen: '2 hours ago',
    lastMessage: 'How is everyone doing?',
    lastMessageTime: '9:05 AM',
    unreadCount: 1,
    avatarUrl: undefined
  },
  {
    id: '3',
    name: 'Sarah Wilson',
    isOnline: true,
    lastSeen: undefined,
    lastMessage: 'See you at the meetup!',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    avatarUrl: undefined
  },
  {
    id: '4',
    name: 'Mike Chen',
    isOnline: false,
    lastSeen: '1 day ago',
    lastMessage: 'Great to catch up with you!',
    lastMessageTime: '2 days ago',
    unreadCount: 0,
    avatarUrl: undefined
  },
  {
    id: '5',
    name: 'Emily Davis',
    isOnline: true,
    lastSeen: undefined,
    lastMessage: 'Looking forward to the event!',
    lastMessageTime: '3 days ago',
    unreadCount: 2,
    avatarUrl: undefined
  }
];

// Mock users for starting new conversations
const mockUsers = [
  { id: 'u1', name: 'Alex Thompson', email: 'alex.thompson@example.com', avatar: 'A' },
  { id: 'u2', name: 'Jessica Lee', email: 'jessica.lee@example.com', avatar: 'J' },
  { id: 'u3', name: 'David Rodriguez', email: 'david.rodriguez@example.com', avatar: 'D' },
  { id: 'u4', name: 'Maria Garcia', email: 'maria.garcia@example.com', avatar: 'M' },
  { id: 'u5', name: 'Kevin Park', email: 'kevin.park@example.com', avatar: 'K' },
  { id: 'u6', name: 'Lisa Chen', email: 'lisa.chen@example.com', avatar: 'L' },
  { id: 'u7', name: 'Tom Wilson', email: 'tom.wilson@example.com', avatar: 'T' },
  { id: 'u8', name: 'Rachel Brown', email: 'rachel.brown@example.com', avatar: 'R' }
];


const DMSidebar: React.FC<DMSidebarProps> = ({ 
  selectedDMId, 
  onDMSelect, 
  onFilterClick, 
  onNewDMClick 
}) => {
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');

  // Filter DMs based on search query and unread toggle
  const filteredDMs = mockDirectMessages.filter(dm => {
    const matchesSearch = dm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         dm.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesUnreadFilter = showUnreadOnly ? dm.unreadCount > 0 : true;
    return matchesSearch && matchesUnreadFilter;
  });

  // Filter users for new conversation search
  const filteredUsers = mockUsers.filter(user => 
    user.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  const handleNewDMClick = () => {
    setShowSearchModal(true);
    setUserSearchQuery('');
  };

  const handleCloseSearchModal = () => {
    setShowSearchModal(false);
    setUserSearchQuery('');
  };

  const handleStartConversation = (user: any) => {
    // TODO: Implement actual conversation creation
    console.log('Starting conversation with:', user);
    alert(`Starting conversation with ${user.name}`);
    handleCloseSearchModal();
  };

  const renderDMList = (dms: DirectMessage[]) => (
    <List sx={{ py: 0 }}>
      {dms.map((dm) => (
        <React.Fragment key={dm.id}>
          <ListItem disablePadding>
            <ListItemButton
              selected={selectedDMId === dm.id}
              onClick={() => onDMSelect(dm)}
              sx={{
                py: 1.5,
                px: 3,
                transition: 'all 0.2s ease',
                '&.Mui-selected': {
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  borderRight: '3px solid #4c064c',
                  '&:hover': {
                    bgcolor: 'rgba(76, 6, 76, 0.15)',
                  }
                },
                '&:hover': {
                  bgcolor: 'rgba(76, 6, 76, 0.05)',
                  transform: 'translateX(2px)',
                }
              }}
            >
              <ListItemAvatar>
                <Badge
                  badgeContent={dm.unreadCount}
                  color="primary"
                  invisible={dm.unreadCount === 0}
                >
                  <Avatar 
                    sx={{ 
                      width: 40, 
                      height: 40, 
                      bgcolor: '#4c064c',
                      color: '#fff',
                      fontWeight: 600,
                      fontSize: '1rem'
                    }}
                  >
                    {dm.name[0]}
                  </Avatar>
                </Badge>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography sx={{ 
                      fontWeight: selectedDMId === dm.id ? 700 : 600, 
                      color: selectedDMId === dm.id ? '#3a054a' : '#4c064c',
                      fontSize: '0.9rem',
                      transition: 'all 0.2s ease'
                    }}>
                      {dm.name}
                    </Typography>
                    <Typography sx={{ 
                      fontSize: '0.7rem', 
                      color: selectedDMId === dm.id ? '#4c064c' : '#666',
                      fontWeight: selectedDMId === dm.id ? 600 : 500,
                      transition: 'all 0.2s ease'
                    }}>
                      {dm.lastMessageTime}
                    </Typography>
                  </Box>
                }
                secondary={
                  <Typography sx={{ 
                    fontSize: '0.8rem', 
                    color: selectedDMId === dm.id ? '#4c064c' : '#666',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 200,
                    fontWeight: selectedDMId === dm.id ? 500 : 400,
                    transition: 'all 0.2s ease'
                  }}>
                    {dm.lastMessage}
                  </Typography>
                }
              />
            </ListItemButton>
          </ListItem>
        </React.Fragment>
      ))}
    </List>
  );

  return (
    <Box sx={{ 
      width: '100%', 
      borderRight: '1px solid #eee',
      bgcolor: '#fff',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden' // Prevent outer scroll
    }}>
      {/* Header with Toggle and New DM Button */}
      <Box sx={{ 
        p: 3, 
        borderBottom: '1px solid #eee',
        bgcolor: '#faf6fa',
        transition: 'all 0.3s ease'
      }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          mb: showUnreadOnly ? 2 : 0
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PersonIcon sx={{ fontSize: '1.1rem', color: '#4c064c' }} />
            <Typography sx={{
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#4c064c',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Direct Messages
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Unread Toggle */}
            <FormControlLabel
              control={
                <Switch
                  checked={showUnreadOnly}
                  onChange={(e) => setShowUnreadOnly(e.target.checked)}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: '#4c064c',
                      '&:hover': {
                        backgroundColor: 'rgba(76, 6, 76, 0.08)',
                      },
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: '#4c064c',
                    },
                  }}
                />
              }
              label={
                <Typography sx={{ 
                  fontSize: '0.75rem', 
                  color: '#666',
                  fontWeight: 500
                }}>
                  {showUnreadOnly ? 'Unread' : 'All'}
                </Typography>
              }
            />
            
            {/* New DM Button */}
            <Tooltip title="Start new conversation">
              <IconButton
                size="small"
                onClick={handleNewDMClick}
                sx={{
                  color: '#4c064c',
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  transition: 'all 0.2s ease',
                  '&:hover': { 
                    bgcolor: 'rgba(76, 6, 76, 0.2)',
                    transform: 'scale(1.05)',
                    boxShadow: '0 2px 8px rgba(76, 6, 76, 0.2)',
                  }
                }}
              >
                <AddIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Search Bar with enhanced spacing when unread is active */}
        <Box sx={{ 
          mt: showUnreadOnly ? 2 : 1,
          transition: 'all 0.3s ease'
        }}>
          <TextField
            fullWidth
            placeholder="Find a DM"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#fff',
                '& fieldset': {
                  borderColor: '#ddd',
                  borderWidth: '1px',
                },
                '&:hover fieldset': {
                  borderColor: '#4c064c',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4c064c',
                  borderWidth: '2px'
                },
              },
              '& .MuiInputLabel-root': {
                color: '#666',
              }
            }}
          />
        </Box>
      </Box>

      {/* Direct Messages List */}
      <Box sx={{ 
        flex: 1, 
        overflow: 'auto',
        '&::-webkit-scrollbar': {
          width: '6px',
        },
        '&::-webkit-scrollbar-track': {
          bgcolor: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          bgcolor: 'rgba(76, 6, 76, 0.2)',
          borderRadius: '3px',
          '&:hover': {
            bgcolor: 'rgba(76, 6, 76, 0.3)',
          }
        }
      }}>
        {renderDMList(filteredDMs)}
      </Box>

      {/* Search Modal for New Conversations */}
      <Dialog
        open={showSearchModal}
        onClose={handleCloseSearchModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <DialogTitle sx={{
          bgcolor: '#faf6fa',
          borderBottom: '1px solid #e0e0e0',
          fontWeight: 600,
          color: '#333',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 3, // Increase bottom padding for better separation
          pt: 3  // Ensure consistent top padding
        }}>
          <Typography variant="h6" sx={{ 
            fontWeight: 600, 
            color: '#333',
            fontSize: '1.1rem'
          }}>
            Start New Conversation
          </Typography>
          <IconButton
            onClick={handleCloseSearchModal}
            size="small"
            sx={{ 
              color: '#666',
              '&:hover': {
                bgcolor: 'rgba(0, 0, 0, 0.04)',
                color: '#333'
              }
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 3, pb: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Search Input with enhanced spacing */}
            <Box sx={{ 
              pt: 2, // Add top padding for better separation from title
              pb: 1  // Add bottom padding for better separation from user list
            }}>
              <TextField
                label="Search people"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder="Search by name or email..."
                fullWidth
                autoFocus
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#666' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#ddd',
                    },
                    '&:hover fieldset': {
                      borderColor: '#4c064c',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#4c064c',
                      borderWidth: '2px'
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: '#666',
                    '&.Mui-focused': {
                      color: '#4c064c'
                    }
                  }
                }}
              />
            </Box>

            {/* User List with enhanced spacing */}
            <Box sx={{ 
              maxHeight: 300, 
              overflow: 'auto',
              pt: 1, // Add top padding for separation from search field
              borderTop: '1px solid #f0f0f0', // Add subtle separator
              mt: 1 // Add margin top for better visual separation
            }}>
              {filteredUsers.length > 0 ? (
                <List sx={{ py: 0 }}>
                  {filteredUsers.map((user, index) => (
                    <ListItem
                      key={user.id}
                      disablePadding
                      sx={{
                        '&:hover': {
                          bgcolor: 'rgba(76, 6, 76, 0.05)'
                        },
                        // Add bottom border for better separation between items
                        borderBottom: index < filteredUsers.length - 1 ? '1px solid #f8f8f8' : 'none'
                      }}
                    >
                      <ListItemButton
                        onClick={() => handleStartConversation(user)}
                        sx={{ 
                          py: 2, // Increase vertical padding for better touch targets
                          px: 3, // Increase horizontal padding for better spacing
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              width: 44, // Slightly larger avatar
                              height: 44,
                              bgcolor: '#4c064c',
                              color: '#fff',
                              fontWeight: 600
                            }}
                          >
                            {user.avatar}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography sx={{ 
                              fontWeight: 600, 
                              color: '#333',
                              fontSize: '0.95rem',
                              mb: 0.5 // Add margin bottom for better separation
                            }}>
                              {user.name}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary" sx={{
                              fontSize: '0.85rem',
                              lineHeight: 1.4
                            }}>
                              {user.email}
                            </Typography>
                          }
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Box sx={{ 
                  textAlign: 'center', 
                  py: 4, // Increase padding for empty state
                  px: 3
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{
                    fontSize: '0.9rem',
                    lineHeight: 1.5
                  }}>
                    {userSearchQuery ? 'No users found matching your search.' : 'Start typing to search for people...'}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default DMSidebar;
