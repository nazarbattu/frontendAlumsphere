import React, { useState } from 'react';
import { Box, Typography, Avatar, List, ListItem, ListItemAvatar, ListItemText, ListItemButton, Divider, Badge, IconButton, Tooltip, Collapse } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import AddIcon from '@mui/icons-material/Add';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TagIcon from '@mui/icons-material/Tag';
import PersonIcon from '@mui/icons-material/Person';
import MoreVertIcon from '@mui/icons-material/MoreVert';

// Mock chat data - replace with actual data from backend later
const mockChannels = [
  {
    id: '1',
    name: 'General Discussion',
    isGroup: true,
    memberCount: 15,
    lastMessage: 'Great to see everyone! This platform looks amazing.',
    lastMessageTime: '9:10 AM',
    unreadCount: 2,
    avatarUrl: undefined
  },
  {
    id: '2',
    name: 'Alumni Updates',
    isGroup: true,
    memberCount: 8,
    lastMessage: 'New job opportunities posted!',
    lastMessageTime: '8:45 AM',
    unreadCount: 0,
    avatarUrl: undefined
  },
  {
    id: '3',
    name: 'Tech Talk',
    isGroup: true,
    memberCount: 23,
    lastMessage: 'Anyone familiar with React 18?',
    lastMessageTime: '7:30 AM',
    unreadCount: 5,
    avatarUrl: undefined
  }
];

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
  onChatSelect: (chat: any) => void;
  onFilterClick?: () => void;
  onNewChatClick?: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ 
  selectedChatId, 
  onChatSelect, 
  onFilterClick, 
  onNewChatClick 
}) => {
  const [channelsExpanded, setChannelsExpanded] = useState(true);
  const [directMessagesExpanded, setDirectMessagesExpanded] = useState(true);

  const renderChatList = (chats: any[]) => (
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
                <Badge
                  badgeContent={chat.unreadCount}
                  color="primary"
                  invisible={chat.unreadCount === 0}
                >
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
                </Badge>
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
                    {chat.isGroup && (
                      <Typography sx={{ 
                        fontSize: '0.65rem', 
                        color: '#4c064c',
                        fontWeight: 600,
                        bgcolor: selectedChatId === chat.id ? 'rgba(76, 6, 76, 0.2)' : 'rgba(76, 6, 76, 0.1)',
                        px: 0.8,
                        py: 0.2,
                        borderRadius: 1,
                        transition: 'all 0.2s ease'
                      }}>
                        {chat.memberCount}
                      </Typography>
                    )}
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
          <Tooltip title="Filter conversations">
            <IconButton
              size="small"
              onClick={onFilterClick}
              sx={{
                color: '#4c064c',
                transition: 'all 0.2s ease',
                p: 0,
                ml: { xs: '0px', sm: '0px', md: '-2px' }, // Responsive alignment
                '&:hover': { 
                  bgcolor: 'rgba(76, 6, 76, 0.1)',
                  transform: 'scale(1.05)',
                }
              }}
            >
              <FilterListIcon sx={{ fontSize: { xs: '1rem', sm: '1.1rem' } }} />
            </IconButton>
          </Tooltip>
        </Box>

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
                  const hasUnread = mockChannels.some(chat => chat.unreadCount > 0);
                  return hasUnread ? '#e53e3e' : '#4c064c';
                })(),
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                transition: 'color 0.2s ease'
              }}>
                Channels
              </Typography>
              <Typography sx={{
                fontSize: '0.7rem',
                color: '#666',
                bgcolor: '#f0f0f0',
                px: 0.8,
                py: 0.2,
                borderRadius: 1,
                fontWeight: 500
              }}>
                {mockChannels.length}
              </Typography>
            </Box>
            
            {/* Right side - Three dots menu and Expand/Collapse Arrow */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {/* Three dots menu - visible on hover */}
              <Tooltip title="Channel options">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Add your channel options handler here
                  }}
                  sx={{
                    opacity: 0,
                    transition: 'opacity 0.2s ease',
                    color: '#666',
                    '&:hover': {
                      bgcolor: 'rgba(76, 6, 76, 0.1)',
                      color: '#4c064c',
                    }
                  }}
                  className="accordion-options-btn"
                >
                  <MoreVertIcon sx={{ fontSize: '1rem' }} />
                </IconButton>
              </Tooltip>
              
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
            {renderChatList(mockChannels)}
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
                  const hasUnread = mockDirectMessages.some(chat => chat.unreadCount > 0);
                  return hasUnread ? '#e53e3e' : '#4c064c';
                })(),
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                transition: 'color 0.2s ease'
              }}>
                Direct Messages
              </Typography>
              <Typography sx={{
                fontSize: '0.7rem',
                color: '#666',
                bgcolor: '#f0f0f0',
                px: 0.8,
                py: 0.2,
                borderRadius: 1,
                fontWeight: 500
              }}>
                {mockDirectMessages.length}
              </Typography>
            </Box>
            
            {/* Right side - Three dots menu and Expand/Collapse Arrow */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {/* Three dots menu - visible on hover */}
              <Tooltip title="Direct message options">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Add your DM options handler here
                  }}
                  sx={{
                    opacity: 0,
                    transition: 'opacity 0.2s ease',
                    color: '#666',
                    '&:hover': {
                      bgcolor: 'rgba(76, 6, 76, 0.1)',
                      color: '#4c064c',
                    }
                  }}
                  className="accordion-options-btn"
                >
                  <MoreVertIcon sx={{ fontSize: '1rem' }} />
                </IconButton>
              </Tooltip>
              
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
            {renderChatList(mockDirectMessages)}
          </Collapse>
        </Box>
      </Box>
    </Box>
  );
};

export default ChatSidebar;
