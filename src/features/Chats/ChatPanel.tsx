'use client'

import React from 'react';
import { Box, Typography, Avatar, IconButton } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';
import SimpleProfileModal from '@/components/shared/SimpleProfileModal';

interface ChatPanelProps {
  name: string;
  avatarUrl?: string;
  isGroup?: boolean;
  memberCount?: number;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ name, avatarUrl, isGroup, memberCount }) => {
  const [profileModalOpen, setProfileModalOpen] = React.useState(false);
  const [selectedUserName, setSelectedUserName] = React.useState<string>('');

  const handleUserClick = (user: any) => {
    setSelectedUserName(user.name);
    setProfileModalOpen(true);
  };

  const handleCloseProfileModal = () => {
    setProfileModalOpen(false);
    setSelectedUserName('');
  };

  return (
    <>
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        height: '100%',
        bgcolor: '#1a1a1a'
      }}>
        {/* Header */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          px: 3,
          py: 1.5,
          minHeight: 54,
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          bgcolor: '#1a1a1a'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {!isGroup && (
          <Box sx={{ position: 'relative' }}>
            <Avatar src={avatarUrl} sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: '#e6c6f7', color: '#4c064c', fontWeight: 600, fontSize: '1.1rem' }}>
              {name?.split(' ').map(n => n[0]).join('').toUpperCase()}
            </Avatar>
            <Box
              sx={{
                position: 'absolute',
                bottom: -2,
                right: -2,
                width: 12,
                height: 12,
                borderRadius: '50%',
                bgcolor: '#00d924',
                border: '2px solid var(--background)',
              }}
            />
          </Box>
        )}
        <Typography variant="h6" sx={{ 
          fontWeight: 700, 
          color: '#fff', 
          fontSize: '18px',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif',
          lineHeight: '1.33334',
          letterSpacing: '-0.025em'
        }}>
          {isGroup ? `#${name}` : name}
        </Typography>
      </Box>
        </Box>

        {/* Messages */}
        <Box sx={{ 
          flex: 1, 
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <ChatMessages onUserClick={handleUserClick} />
        </Box>

        {/* Chat Input */}
        <Box sx={{ 
          p: 2,
          borderTop: '1px solid rgba(255,255,255,0.1)',
          bgcolor: '#1a1a1a'
        }}>
          <ChatInput />
        </Box>

      </Box>

      {/* Profile Modal */}
      <SimpleProfileModal
        open={profileModalOpen}
        onClose={handleCloseProfileModal}
        userName={selectedUserName}
      />
    </>
  );
};

export default ChatPanel; 