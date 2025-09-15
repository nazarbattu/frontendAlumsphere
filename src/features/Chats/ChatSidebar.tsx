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
import DirectMessageModal from './DirectMessageModal';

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
    name: 'Charlie Brown',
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
  onNewDirectMessageClick?: () => void;
  channels?: Chat[]; // Add channels prop
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ 
  selectedChatId, 
  onChatSelect, 
  onFilterClick, 
  onNewChatClick,
  onNewDirectMessageClick,
  channels = [] // Default to empty array
}) => {
  const [channelsExpanded, setChannelsExpanded] = useState(true);
  const [directMessagesExpanded, setDirectMessagesExpanded] = useState(true);
  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null);
  const [currentFilter, setCurrentFilter] = useState<'all' | 'unreads' | 'mentions'>('all');
  const [directMessageModalOpen, setDirectMessageModalOpen] = useState(false);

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

  const handleDirectMessageClick = () => {
    setDirectMessageModalOpen(true);
    if (onNewDirectMessageClick) {
      onNewDirectMessageClick();
    }
  };

  const handleStartDirectMessage = (person: any) => {
    // Create a new direct message chat
    const newDirectMessage: Chat = {
      id: `dm-${person.id}`,
      name: person.name,
      isGroup: false,
      lastMessage: 'Conversation started',
      lastMessageTime: new Date().toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      }),
      unreadCount: 0
    };
    
    // Select the new direct message
    onChatSelect(newDirectMessage);
    
    // Close the modal
    setDirectMessageModalOpen(false);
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
                py: 0.5,
                px: 3,
                transition: 'all 0.2s ease',
                '&.Mui-selected': {
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.15)',
                  }
                },
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.05)',
                }
              }}
            >
              {!chat.isGroup && (
                <ListItemAvatar sx={{ minWidth: 'auto', mr: 2 }}>
                  <Box sx={{ position: 'relative' }}>
                    <Avatar 
                      sx={{ 
                        width: 32, 
                        height: 32, 
                        bgcolor: '#4c064c',
                        color: '#ffffff',
                        fontWeight: 600,
                        fontSize: '10px',
                        fontFamily: "'Lato', 'Helvetica Neue', Helvetica, Arial, sans-serif",
                        borderRadius: '6px'
                      }}
                    >
                      {chat.name[0]}
                    </Avatar>
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: -1,
                        right: -1,
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: (chat.name === 'Alice Johnson' || chat.name === 'Charlie Brown') ? '#4caf50' : '#9e9e9e',
                        border: '2px solid #4c064c'
                      }}
                    />
                  </Box>
                </ListItemAvatar>
              )}
              <ListItemText
                primary={
                  <Typography sx={{ 
                    fontWeight: 600, 
                    color: '#ffffff',
                    fontSize: '15px',
                    fontFamily: "'Lato', 'Helvetica Neue', Helvetica, Arial, sans-serif",
                    transition: 'all 0.2s ease'
                  }}>
                    {chat.isGroup ? `#${chat.name}` : chat.name}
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
      borderRight: '1px solid #333',
      background: 'linear-gradient(180deg, #3f0e3f 0%, #2d1b2d 100%)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden' // Prevent outer scroll
    }}>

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
          bgcolor: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '3px',
          '&:hover': {
            bgcolor: 'rgba(255, 255, 255, 0.3)',
          }
        }
      }}>
        {/* Channels Section */}
        <Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 3,
              py: 1,
              background: 'linear-gradient(180deg, #3f0e3f 0%, #2d1b2d 100%)',
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.05)',
                '& .accordion-options-btn': {
                  opacity: 1,
                }
              }
            }}
          >
            {/* Left side - Dropdown arrow and Title */}
            <Box 
              onClick={() => setChannelsExpanded(!channelsExpanded)}
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1,
                cursor: 'pointer',
                flex: 1
              }}
            >
              <ExpandMoreIcon 
                sx={{ 
                  fontSize: '1rem',
                  color: '#ffffff',
                  transform: channelsExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 0.2s ease'
                }} 
              />
              <Typography sx={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#ffffff',
                textTransform: 'none',
                letterSpacing: '0.5px',
                fontFamily: "'Lato', 'Helvetica Neue', Helvetica, Arial, sans-serif",
                transition: 'color 0.2s ease'
              }}>
                Channels
              </Typography>
            </Box>
            
            {/* Right side - Plus Icon */}
            <IconButton
              size="small"
              onClick={onNewChatClick}
              sx={{
                color: '#ffffff',
                bgcolor: 'transparent',
                transition: 'all 0.2s ease',
                p: 0.5,
                '&:hover': { 
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                }
              }}
            >
              <AddIcon sx={{ fontSize: '1rem' }} />
            </IconButton>
          </Box>
          <Divider sx={{ borderBottom: '1px solid rgba(255,255,255,0.1)', mx: 0 }} />
          <Collapse in={channelsExpanded} timeout={200}>
            {renderChatList(getFilteredChannels())}
          </Collapse>
        </Box>

        {/* Spacing between sections */}
        <Box sx={{ py: 1 }} />

        {/* Direct Messages Section */}
        <Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 3,
              py: 1,
              background: 'linear-gradient(180deg, #3f0e3f 0%, #2d1b2d 100%)',
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.05)',
                '& .accordion-options-btn': {
                  opacity: 1,
                }
              }
            }}
          >
            {/* Left side - Dropdown arrow and Title */}
            <Box 
              onClick={() => setDirectMessagesExpanded(!directMessagesExpanded)}
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1,
                cursor: 'pointer',
                flex: 1
              }}
            >
              <ExpandMoreIcon 
                sx={{ 
                  fontSize: '1rem',
                  color: '#ffffff',
                  transform: directMessagesExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 0.2s ease'
                }} 
              />
              <Typography sx={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#ffffff',
                textTransform: 'none',
                letterSpacing: '0.5px',
                fontFamily: "'Lato', 'Helvetica Neue', Helvetica, Arial, sans-serif",
                transition: 'color 0.2s ease'
              }}>
                Direct messages
              </Typography>
            </Box>
            
            {/* Right side - Person with Plus Icon */}
            <IconButton
              size="small"
              onClick={handleDirectMessageClick}
              sx={{
                color: '#ffffff',
                bgcolor: 'transparent',
                transition: 'all 0.2s ease',
                p: 0.5,
                '&:hover': { 
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                }
              }}
            >
              <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <PersonIcon sx={{ fontSize: '1rem' }} />
                <AddIcon sx={{ 
                  fontSize: '0.6rem', 
                  position: 'absolute',
                  left: '-2px',
                  top: '2px'
                }} />
              </Box>
            </IconButton>
          </Box>
          <Divider sx={{ borderBottom: '1px solid rgba(255,255,255,0.1)', mx: 0 }} />
          <Box sx={{ py: 1 }} />
          <Collapse in={directMessagesExpanded} timeout={200}>
            {renderChatList(getFilteredDirectMessages())}
          </Collapse>
        </Box>
      </Box>

      {/* Direct Message Modal */}
      <DirectMessageModal
        open={directMessageModalOpen}
        onClose={() => setDirectMessageModalOpen(false)}
        onStartConversation={handleStartDirectMessage}
      />
    </Box>
  );
};

export default ChatSidebar;
