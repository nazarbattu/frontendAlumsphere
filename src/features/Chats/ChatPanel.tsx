import React from 'react';
import { Box } from '@mui/material';
import ChatHeader from './ChatHeader';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';
// TODO: These components don't exist in the project yet - uncomment when implemented
// import UserProfileSidebar from '@/features/profile/UserProfileSidebar';
// import ProfileModal from '@/features/profile/ProfileModal';

interface ChatPanelProps {
  name: string;
  avatarUrl?: string;
  isGroup?: boolean;
  memberCount?: number;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ name, avatarUrl, isGroup, memberCount }) => {
  // TODO: These state variables are for profile functionality that doesn't exist yet
  // const [sidebarOpen, setSidebarOpen] = React.useState(false);
  // const [selectedUser, setSelectedUser] = React.useState<any>(null);
  // const [profileModalOpen, setProfileModalOpen] = React.useState(false);

  const handleUserClick = (user: any) => {
    // TODO: Implement user profile functionality when components are available
    console.log('User clicked:', user);
    // setSelectedUser(user);
    // setSidebarOpen(true);
  };

  // TODO: These functions are for profile functionality that doesn't exist yet
  // const handleCloseSidebar = () => {
  //   setSidebarOpen(false);
  // };

  // const handleViewProfile = () => {
  //   setProfileModalOpen(true);
  // };

  // const handleCloseProfileModal = () => {
  //   setProfileModalOpen(false);
  // };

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
      
      {/* TODO: Uncomment when UserProfileSidebar component is implemented */}
      {/* <UserProfileSidebar
        open={sidebarOpen}
        onClose={handleCloseSidebar}
        user={selectedUser}
        onSendDM={() => {}}
        onViewProfile={handleViewProfile}
      /> */}
      
      {/* TODO: Uncomment when ProfileModal component is implemented */}
      {/* <ProfileModal
        open={profileModalOpen}
        onClose={handleCloseProfileModal}
        user={selectedUser}
      /> */}
    </>
  );
};

export default ChatPanel; 