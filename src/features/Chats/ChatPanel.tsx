import React from 'react';
import { Box } from '@mui/material';
import ChatHeader from './ChatHeader';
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
        bgcolor: '#fff',
        borderRadius: 0,
        boxShadow: 0,
        overflow: 'hidden'
      }}>
        <ChatHeader name={name} avatarUrl={avatarUrl} isGroup={isGroup} memberCount={memberCount} />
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

export default ChatPanel; 