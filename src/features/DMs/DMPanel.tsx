'use client'

import React from 'react';
import { Box } from '@mui/material';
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
