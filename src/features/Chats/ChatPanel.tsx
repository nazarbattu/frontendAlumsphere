import React from 'react';
import { Box, Typography, Avatar, Divider, IconButton, Badge } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';
import { useChat } from '@/contexts/ChatContext';
import { useUser } from '@/contexts/UserContext';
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
  const { currentUser } = useChat();
  const { user, setTestUserData } = useUser();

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
        bgcolor: '#fff'
      }}>
        {/* Header */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          borderBottom: '1px solid #e0e0e0',
          bgcolor: '#faf6fa'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar 
              src={avatarUrl}
              sx={{ 
                width: 40, 
                height: 40, 
                bgcolor: '#4c064c',
                color: '#fff'
              }}
            >
              {name[0]}
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#333' }}>
                {name}
              </Typography>
              {isGroup && memberCount && (
                <Typography variant="body2" color="text.secondary">
                  {memberCount} members
                </Typography>
              )}
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Temporary test button - remove in production */}
            <button 
              onClick={setTestUserData}
              style={{
                padding: '4px 8px',
                fontSize: '12px',
                backgroundColor: '#4c064c',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Set Ryan Taylor
            </button>
            
            <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
              Current: {currentUser}
            </Typography>
            
            <IconButton size="small">
              <MoreVertIcon />
            </IconButton>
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

        {/* Input */}
        <ChatInput />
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