'use client'

import React from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DMHeader from './DMHeader';
import ChatMessages from '../Chats/ChatMessages';
import ChatInput from '../Chats/ChatInput';
import SimpleProfileModal from '@/components/shared/SimpleProfileModal';
import { DMPanelProps } from './DMTypes';

const DMPanel: React.FC<DMPanelProps> = ({ name, avatarUrl, isOnline, lastSeen }) => {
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

  const handleBackToDMs = () => {
    // Navigate back to DM list (this will be handled by the parent component)
    window.history.back();
  };

  return (
    <>
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: '#fff',
        borderRadius: 0,
        boxShadow: 0,
        overflow: 'hidden'
      }}>
        {/* Mobile Back Button */}
        <Box sx={{
          display: { xs: 'flex', sm: 'flex', md: 'none' },
          alignItems: 'center',
          p: 1,
          borderBottom: '1px solid #eee',
          bgcolor: '#faf6fa',
          gap: 1
        }}>
          <IconButton
            onClick={handleBackToDMs}
            size="small"
            sx={{
              color: '#4c064c',
              '&:hover': {
                bgcolor: 'rgba(76, 6, 76, 0.1)'
              }
            }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography sx={{ 
            fontSize: '0.9rem', 
            fontWeight: 600,
            color: '#4c064c'
          }}>
            Back to DMs
          </Typography>
        </Box>

        <DMHeader 
          name={name} 
          avatarUrl={avatarUrl} 
          isOnline={isOnline} 
          lastSeen={lastSeen} 
        />
        <Box sx={{ 
          flex: 1, 
          overflow: 'hidden', 
          display: 'flex', 
          flexDirection: 'column',
          minHeight: 0 // Important for flex child to shrink properly
        }}>
          <ChatMessages onUserClick={handleUserClick} />
        </Box>
        <Box sx={{ flexShrink: 0 }}>
          <ChatInput />
        </Box>
      </Box>
      
      <SimpleProfileModal
        open={profileModalOpen}
        onClose={handleCloseProfileModal}
        userName={selectedUserName}
      />
    </>
  );
};

export default DMPanel;
