'use client'

import React from 'react';
import { Box, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';
import { ChatProvider } from '@/contexts/ChatContext';
import ChatPanel from './ChatPanel';
import ChatSidebar from './ChatSidebar';

export default function ChatsPage() {
  const [selectedChat, setSelectedChat] = React.useState<any>(null);
  const [showCreateChannelModal, setShowCreateChannelModal] = React.useState(false);
  const [newChannelName, setNewChannelName] = React.useState('');
  const [newChannelDescription, setNewChannelDescription] = React.useState('');

  const handleChatSelect = (chat: any) => {
    setSelectedChat(chat);
  };

  const handleFilterClick = () => {
    // TODO: Implement filter functionality
    console.log('Filter clicked');
  };

  const handleNewChatClick = () => {
    setShowCreateChannelModal(true);
  };

  const handleCreateChannel = () => {
    if (newChannelName.trim()) {
      // TODO: Implement actual channel creation API call
      console.log('Creating channel:', {
        name: newChannelName.trim(),
        description: newChannelDescription.trim()
      });
      
      // Reset form and close modal
      setNewChannelName('');
      setNewChannelDescription('');
      setShowCreateChannelModal(false);
    }
  };

  const handleCloseCreateModal = () => {
    setNewChannelName('');
    setNewChannelDescription('');
    setShowCreateChannelModal(false);
  };

  return (
    <ChatProvider>
      <Box sx={{ 
        height: '100%', 
        width: '100%',
        display: 'flex', 
        bgcolor: '#faf6fa',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {/* Chat Sidebar - Responsive */}
        <Box sx={{
          width: {
            xs: selectedChat ? '0px' : '100%', // Mobile: full width when no chat, hidden when chat selected
            sm: selectedChat ? '0px' : '100%', // Small tablets: same as mobile
            md: '320px', // Desktop: fixed width
            lg: '360px', // Large desktop: slightly wider
          },
          minWidth: {
            xs: selectedChat ? '0px' : '280px',
            sm: selectedChat ? '0px' : '300px',
            md: '320px',
            lg: '360px',
          },
          transition: 'width 0.3s ease, min-width 0.3s ease',
          overflow: 'hidden',
          display: {
            xs: selectedChat ? 'none' : 'block', // Mobile: hide sidebar when chat is selected
            sm: selectedChat ? 'none' : 'block', // Small tablets: hide sidebar when chat is selected
            md: 'block', // Desktop: always show
          }
        }}>
          <ChatSidebar
            selectedChatId={selectedChat?.id}
            onChatSelect={handleChatSelect}
            onFilterClick={handleFilterClick}
            onNewChatClick={handleNewChatClick}
          />
        </Box>

        {/* Chat Panel - Responsive */}
        <Box sx={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          minWidth: 0, // Allows flex item to shrink below content size
          position: 'relative'
        }}>
          {selectedChat ? (
            <>
              {/* Mobile Back Button */}
              <Box sx={{
                display: { xs: 'flex', sm: 'flex', md: 'none' },
                alignItems: 'center',
                p: 1,
                borderBottom: '1px solid #eee',
                bgcolor: '#faf6fa',
                gap: 1
              }}>
                <Box
                  onClick={() => setSelectedChat(null)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    cursor: 'pointer',
                    color: '#4c064c',
                    '&:hover': {
                      color: '#3a054a'
                    }
                  }}
                >
                  <Box sx={{ fontSize: '1.2rem' }}>←</Box>
                  <Typography sx={{ fontSize: '0.9rem', fontWeight: 600 }}>
                    Back to chats
                  </Typography>
                </Box>
              </Box>
              <ChatPanel
                name={selectedChat.name}
                avatarUrl={selectedChat.avatarUrl}
                isGroup={selectedChat.isGroup}
                memberCount={selectedChat.memberCount}
              />
            </>
          ) : (
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '100%',
              flexDirection: 'column',
              gap: 2,
              px: 2,
              textAlign: 'center'
            }}>
              <Typography 
                variant="h6" 
                sx={{ 
                  color: '#666',
                  fontSize: { xs: '1.1rem', sm: '1.25rem' }
                }}
              >
                Select a conversation to start messaging
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: '#999',
                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                }}
              >
                Choose from your channels and direct messages on the left
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      {/* Create Channel Modal */}
      <Dialog 
        open={showCreateChannelModal} 
        onClose={handleCloseCreateModal}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ 
          bgcolor: '#faf6fa', 
          borderBottom: '1px solid #e0e0e0',
          fontWeight: 600
        }}>
          Create New Channel
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label="Channel Name"
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              placeholder="e.g., #general-discussion"
              fullWidth
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: '#ddd',
                  },
                  '&:hover fieldset': {
                    borderColor: '#4c064c',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#4c064c',
                  },
                },
              }}
            />
            <TextField
              label="Description (Optional)"
              value={newChannelDescription}
              onChange={(e) => setNewChannelDescription(e.target.value)}
              placeholder="What is this channel about?"
              fullWidth
              multiline
              rows={3}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: '#ddd',
                  },
                  '&:hover fieldset': {
                    borderColor: '#4c064c',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#4c064c',
                  },
                },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, bgcolor: '#faf6fa' }}>
          <Button 
            onClick={handleCloseCreateModal}
            sx={{ 
              color: '#666',
              '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.04)' }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleCreateChannel}
            disabled={!newChannelName.trim()}
            variant="contained"
            sx={{ 
              bgcolor: '#4c064c',
              '&:hover': { bgcolor: '#3a054a' },
              '&:disabled': { bgcolor: '#ccc' }
            }}
          >
            Create Channel
          </Button>
        </DialogActions>
      </Dialog>
    </ChatProvider>
  );
} 