import React, { useState } from 'react';
import { Box, Typography, Avatar, List, ListItem, ListItemAvatar, ListItemText, ListItemButton, Divider, Badge, IconButton, Tooltip, Collapse, Menu, MenuItem, ListItemIcon } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import AddIcon from '@mui/icons-material/Add';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TagIcon from '@mui/icons-material/Tag';
import PersonIcon from '@mui/icons-material/Person';
import CheckIcon from '@mui/icons-material/Check';
import NotificationsIcon from '@mui/icons-material/Notifications';
import VisibilityIcon from '@mui/icons-material/Visibility';

// Chat interface
interface Chat {
  id: string;
  name: string;
  isGroup: boolean;
  memberCount?: number;
  avatarUrl?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

// Mock direct messages data - replace with actual data from backend later
const mockDirectMessages = [
  {
    id: '4',
    name: 'Alice Johnson',
    isGroup: false,
    lastMessage: 'Thanks Alice! Excited to be here.',
    lastMessageTime: '9:05 AM',
    unreadCount: 0,
    avatarUrl: undefined
  },
  {
    id: '5',
    name: 'Bob Smith',
    isGroup: false,
    lastMessage: 'How is everyone doing?',
    lastMessageTime: '9:05 AM',
    unreadCount: 1,
    avatarUrl: undefined
  },
  {
    id: '6',
    name: 'Sarah Wilson',
    isGroup: false,
    lastMessage: 'See you at the meetup!',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    avatarUrl: undefined
  }
];

interface ChatSidebarProps {
  selectedChatId?: string;
  onChatSelect: (chat: Chat) => void;
  onFilterClick?: () => void;
  onNewChatClick?: () => void;
  channels?: Chat[]; // Add channels prop
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ 
  selectedChatId, 
  onChatSelect, 
  onFilterClick, 
  onNewChatClick,
  channels = [] // Default to empty array
}) => {
  const [channelsExpanded, setChannelsExpanded] = useState(true);
  const [directMessagesExpanded, setDirectMessagesExpanded] = useState(true);
  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null);
  const [currentFilter, setCurrentFilter] = useState<'all' | 'unreads' | 'mentions'>('all');

  const handleFilterClick = (event: React.MouseEvent<HTMLElement>) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleFilterClose = () => {
    setFilterAnchorEl(null);
  };

  const handleFilterSelect = (filter: 'all' | 'unreads' | 'mentions') => {
    setCurrentFilter(filter);
    handleFilterClose();
  };

  const getFilteredChannels = () => {
    switch (currentFilter) {
      case 'unreads':
        return channels.filter(chat => (chat.unreadCount || 0) > 0);
      case 'mentions':
        // For now, return channels with unread messages as a placeholder
        // In a real app, this would filter by actual mentions
        return channels.filter(chat => (chat.unreadCount || 0) > 0);
      default:
        return channels;
    }
  };

  const getFilteredDirectMessages = () => {
    switch (currentFilter) {
      case 'unreads':
        return mockDirectMessages.filter(dm => (dm.unreadCount || 0) > 0);
      case 'mentions':
        // For now, return DMs with unread messages as a placeholder
        // In a real app, this would filter by actual mentions
        return mockDirectMessages.filter(dm => (dm.unreadCount || 0) > 0);
      default:
        return mockDirectMessages;
    }
  };

  const renderChatList = (chats: Chat[]) => (
    <List sx={{ py: 0 }}>
      {chats.map((chat) => (
        <React.Fragment key={chat.id}>
          <ListItem disablePadding>
            <ListItemButton
              selected={selectedChatId === chat.id}
              onClick={() => onChatSelect(chat)}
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
                <Avatar 
                  sx={{ 
                    width: 40, 
                    height: 40, 
                    bgcolor: chat.isGroup ? '#e6c6f7' : '#4c064c',
                    color: chat.isGroup ? '#4c064c' : '#fff',
                    fontWeight: 600,
                    fontSize: '1rem'
                  }}
                >
                  {chat.isGroup ? '#' : chat.name[0]}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography sx={{ 
                      fontWeight: selectedChatId === chat.id ? 700 : 600, 
                      color: selectedChatId === chat.id ? '#3a054a' : '#4c064c',
                      fontSize: '0.9rem',
                      transition: 'all 0.2s ease'
                    }}>
                      {chat.isGroup ? `#${chat.name}` : chat.name}
                    </Typography>
                    <Typography sx={{ 
                      fontSize: '0.7rem', 
                      color: selectedChatId === chat.id ? '#4c064c' : '#666',
                      fontWeight: selectedChatId === chat.id ? 600 : 500,
                      transition: 'all 0.2s ease'
                    }}>
                      {chat.lastMessageTime}
                    </Typography>
                  </Box>
                }
                secondary={
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography sx={{ 
                      fontSize: '0.8rem', 
                      color: selectedChatId === chat.id ? '#4c064c' : '#666',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: 160,
                      fontWeight: selectedChatId === chat.id ? 500 : 400,
                      transition: 'all 0.2s ease'
                    }}>
                      {chat.lastMessage}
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
      {/* Top Bar with Filter and New Chat Icons */}
      <Box sx={{ 
        pl: 3,
        pr: 3,
        py: 1.5,
        borderBottom: '1px solid #eee',
        bgcolor: '#faf6fa',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 64
      }}>
        {/* Left: Filter Icon - aligned with accordion header icons */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title={`Current filter: ${currentFilter === 'all' ? 'All Activity' : currentFilter === 'unreads' ? 'Unreads Only' : 'Mentions Only'}`}>
            <IconButton
              size="small"
              onClick={handleFilterClick}
              sx={{
                color: currentFilter === 'all' ? '#4c064c' : '#e53e3e',
                bgcolor: currentFilter === 'all' ? 'transparent' : 'rgba(229, 62, 62, 0.1)',
                transition: 'all 0.2s ease',
                p: 0,
                ml: { xs: '0px', sm: '0px', md: '-2px' }, // Responsive alignment
                '&:hover': { 
                  bgcolor: currentFilter === 'all' ? 'rgba(76, 6, 76, 0.1)' : 'rgba(229, 62, 62, 0.2)',
                  transform: 'scale(1.05)',
                }
              }}
            >
              <FilterListIcon sx={{ fontSize: { xs: '1rem', sm: '1.1rem' } }} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Filter Dropdown Menu */}
        <Menu
          anchorEl={filterAnchorEl}
          open={Boolean(filterAnchorEl)}
          onClose={handleFilterClose}
          PaperProps={{
            sx: {
              borderRadius: 2,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
              minWidth: 180
            }
          }}
        >
          <MenuItem 
            onClick={() => handleFilterSelect('all')}
            sx={{
              bgcolor: currentFilter === 'all' ? 'rgba(76, 6, 76, 0.1)' : 'transparent',
              '&:hover': {
                bgcolor: currentFilter === 'all' ? 'rgba(76, 6, 76, 0.15)' : 'rgba(0, 0, 0, 0.04)'
              }
            }}
          >
            <ListItemIcon>
              <VisibilityIcon sx={{ color: currentFilter === 'all' ? '#4c064c' : '#666' }} />
            </ListItemIcon>
            <ListItemText 
              primary="All Activity" 
              sx={{ 
                color: currentFilter === 'all' ? '#4c064c' : '#333',
                fontWeight: currentFilter === 'all' ? 600 : 400
              }}
            />
            {currentFilter === 'all' && (
              <CheckIcon sx={{ color: '#4c064c', ml: 1 }} />
            )}
          </MenuItem>
          
          <MenuItem 
            onClick={() => handleFilterSelect('unreads')}
            sx={{
              bgcolor: currentFilter === 'unreads' ? 'rgba(229, 62, 62, 0.1)' : 'transparent',
              '&:hover': {
                bgcolor: currentFilter === 'unreads' ? 'rgba(229, 62, 62, 0.15)' : 'rgba(0, 0, 0, 0.04)'
              }
            }}
          >
            <ListItemIcon>
              <NotificationsIcon sx={{ color: currentFilter === 'unreads' ? '#e53e3e' : '#666' }} />
            </ListItemIcon>
            <ListItemText 
              primary="Unreads Only" 
              sx={{ 
                color: currentFilter === 'unreads' ? '#e53e3e' : '#333',
                fontWeight: currentFilter === 'unreads' ? 600 : 400
              }}
            />
            {currentFilter === 'unreads' && (
              <CheckIcon sx={{ color: '#e53e3e', ml: 1 }} />
            )}
          </MenuItem>
          
          <MenuItem 
            onClick={() => handleFilterSelect('mentions')}
            sx={{
              bgcolor: currentFilter === 'mentions' ? 'rgba(255, 193, 7, 0.1)' : 'transparent',
              '&:hover': {
                bgcolor: currentFilter === 'mentions' ? 'rgba(255, 193, 7, 0.15)' : 'rgba(0, 0, 0, 0.04)'
              }
            }}
          >
            <ListItemIcon>
              <NotificationsIcon sx={{ color: currentFilter === 'mentions' ? '#ffc107' : '#666' }} />
            </ListItemIcon>
            <ListItemText 
              primary="Mentions Only" 
              sx={{ 
                color: currentFilter === 'mentions' ? '#ffc107' : '#333',
                fontWeight: currentFilter === 'mentions' ? 600 : 400
              }}
            />
            {currentFilter === 'mentions' && (
              <CheckIcon sx={{ color: '#ffc107', ml: 1 }} />
            )}
          </MenuItem>
        </Menu>

        {/* Right: New Chat Icon */}
        <Tooltip title="Start new conversation">
          <IconButton
            size="small"
            onClick={onNewChatClick}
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

      {/* Accordion Sections */}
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
        {/* Channels Section */}
        <Box sx={{ borderBottom: '1px solid #f0f0f0' }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 3,
              py: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: 'rgba(76, 6, 76, 0.03)',
                '& .accordion-options-btn': {
                  opacity: 1,
                }
              }
            }}
          >
            {/* Left side - Title and Count (Clickable for expand/collapse) */}
            <Box 
              onClick={() => setChannelsExpanded(!channelsExpanded)}
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1.5,
                cursor: 'pointer',
                flex: 1
              }}
            >
              <TagIcon sx={{ fontSize: '1.1rem', color: '#4c064c' }} />
              <Typography sx={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: (() => {
                  const hasUnread = channels.some(chat => (chat.unreadCount || 0) > 0);
                  return hasUnread ? '#e53e3e' : '#4c064c';
                })(),
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                transition: 'color 0.2s ease'
              }}>
                Channels
              </Typography>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 500
              }}>
                {getFilteredChannels().length}
              </Typography>
            </Box>
            
            {/* Right side - Expand/Collapse Arrow */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {/* Expand/Collapse Arrow (Clickable) */}
              <IconButton
                size="small"
                onClick={() => setChannelsExpanded(!channelsExpanded)}
                sx={{
                  color: '#666',
                  '&:hover': {
                    bgcolor: 'rgba(76, 6, 76, 0.1)',
                    color: '#4c064c',
                  }
                }}
              >
                <ExpandMoreIcon 
                  sx={{ 
                    fontSize: '1.2rem',
                    transform: channelsExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                    transition: 'transform 0.2s ease'
                  }} 
                />
              </IconButton>
            </Box>
          </Box>
          <Collapse in={channelsExpanded} timeout={200}>
            {renderChatList(getFilteredChannels())}
          </Collapse>
        </Box>

        {/* Direct Messages Section */}
        <Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 3,
              py: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: 'rgba(76, 6, 76, 0.03)',
                '& .accordion-options-btn': {
                  opacity: 1,
                }
              }
            }}
          >
            {/* Left side - Title and Count (Clickable for expand/collapse) */}
            <Box 
              onClick={() => setDirectMessagesExpanded(!directMessagesExpanded)}
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1.5,
                cursor: 'pointer',
                flex: 1
              }}
            >
              <PersonIcon sx={{ fontSize: '1.1rem', color: '#4c064c' }} />
              <Typography sx={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: (() => {
                  const hasUnread = mockDirectMessages.some(chat => (chat.unreadCount || 0) > 0);
                  return hasUnread ? '#e53e3e' : '#4c064c';
                })(),
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                transition: 'color 0.2s ease'
              }}>
                Direct Messages
              </Typography>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 500
              }}>
                {getFilteredDirectMessages().length}
              </Typography>
            </Box>
            
            {/* Right side - Expand/Collapse Arrow */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {/* Expand/Collapse Arrow (Clickable) */}
              <IconButton
                size="small"
                onClick={() => setDirectMessagesExpanded(!directMessagesExpanded)}
                sx={{
                  color: '#666',
                  '&:hover': {
                    bgcolor: 'rgba(76, 6, 76, 0.1)',
                    color: '#4c064c',
                  }
                }}
              >
                <ExpandMoreIcon 
                  sx={{ 
                    fontSize: '1.2rem',
                    transform: directMessagesExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                    transition: 'transform 0.2s ease'
                  }} 
                />
              </IconButton>
            </Box>
          </Box>
          <Collapse in={directMessagesExpanded} timeout={200}>
            {renderChatList(getFilteredDirectMessages())}
          </Collapse>
        </Box>
      </Box>
    </Box>
  );
};

export default ChatSidebar;
