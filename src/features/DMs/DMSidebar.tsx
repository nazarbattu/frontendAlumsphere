'use client'

import React, { useState } from 'react';
import { Box, Typography, Avatar, List, ListItem, ListItemAvatar, ListItemText, ListItemButton, Badge, IconButton, Tooltip, Switch, FormControlLabel, TextField } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import CircleIcon from '@mui/icons-material/Circle';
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



const DMSidebar: React.FC<DMSidebarProps> = ({ 
  selectedDMId, 
  onDMSelect, 
  onFilterClick, 
  onNewDMClick 
}) => {
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter DMs based on search query and unread toggle
  const filteredDMs = mockDirectMessages.filter(dm => {
    const matchesSearch = dm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         dm.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesUnreadFilter = showUnreadOnly ? dm.unreadCount > 0 : true;
    return matchesSearch && matchesUnreadFilter;
  });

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
                  <Box sx={{ position: 'relative' }}>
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
                    {/* Online status indicator */}
                    <CircleIcon 
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        fontSize: '12px',
                        color: dm.isOnline ? '#4caf50' : '#ccc',
                        bgcolor: '#fff',
                        borderRadius: '50%',
                        border: '2px solid #fff'
                      }}
                    />
                  </Box>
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
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography sx={{ 
                      fontSize: '0.8rem', 
                      color: selectedDMId === dm.id ? '#4c064c' : '#666',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: 160,
                      fontWeight: selectedDMId === dm.id ? 500 : 400,
                      transition: 'all 0.2s ease'
                    }}>
                      {dm.lastMessage}
                    </Typography>
                    {/* Online status text */}
                    <Typography sx={{ 
                      fontSize: '0.65rem', 
                      color: dm.isOnline ? '#4caf50' : '#999',
                      fontWeight: 600,
                      transition: 'all 0.2s ease'
                    }}>
                      {dm.isOnline ? 'Online' : dm.lastSeen}
                    </Typography>
                  </Box>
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
      {/* Top Bar with Title, Toggle, and New Chat Icon */}
      <Box sx={{ 
        pl: 3,
        pr: 3,
        py: 2,
        borderBottom: '1px solid #eee',
        bgcolor: '#faf6fa',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 64
      }}>
        {/* Left: Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <PersonIcon sx={{ fontSize: '1.2rem', color: '#4c064c' }} />
          <Typography sx={{
            fontSize: '1rem',
            fontWeight: 600,
            color: '#4c064c',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Direct Messages
          </Typography>
        </Box>

        {/* Right: Toggle and New Chat Icon */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Unread/All Toggle */}
          <FormControlLabel
            control={
              <Switch
                checked={showUnreadOnly}
                onChange={(e) => setShowUnreadOnly(e.target.checked)}
                size="small"
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: '#4c064c',
                  },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: '#4c064c',
                  },
                }}
              />
            }
            label={
              <Typography sx={{ fontSize: '0.75rem', color: '#666', fontWeight: 500 }}>
                {showUnreadOnly ? 'Unread' : 'All'}
              </Typography>
            }
            sx={{ mr: 0 }}
          />

          {/* New Chat Icon */}
          <Tooltip title="Start new conversation">
            <IconButton
              size="small"
              onClick={onNewDMClick}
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

      {/* Search Section */}
      <Box sx={{ 
        p: 3,
        borderBottom: '1px solid #eee',
        bgcolor: '#fff'
      }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Find a DM"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              '& fieldset': {
                borderColor: '#e0e0e0',
              },
              '&:hover fieldset': {
                borderColor: '#4c064c',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#4c064c',
              },
            },
            '& .MuiInputBase-input': {
              fontSize: '0.875rem',
              '&::placeholder': {
                color: '#999',
                opacity: 1,
              },
            },
          }}
        />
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
    </Box>
  );
};

export default DMSidebar;
