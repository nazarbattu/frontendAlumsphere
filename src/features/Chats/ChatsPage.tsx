'use client'

import React from 'react';
import { Box, Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';
import { ChatProvider } from '@/contexts/ChatContext';
import ChatPanel from './ChatPanel';
import ChatSidebar from './ChatSidebar';

// Mock chat data structure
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

export default function ChatsPage() {
  const [selectedChat, setSelectedChat] = React.useState<Chat | null>(null);
  const [showCreateChannelModal, setShowCreateChannelModal] = React.useState(false);
  const [newChannelName, setNewChannelName] = React.useState('');
  const [newChannelDescription, setNewChannelDescription] = React.useState('');
  
  // Mock channels data - in a real app, this would come from an API
  const [channels, setChannels] = React.useState<Chat[]>([
    {
      id: '1',
      name: 'general',
      isGroup: true,
      memberCount: 15,
      lastMessage: 'Great to see everyone! T...',
      lastMessageTime: '9:10 AM',
      unreadCount: 2
    },
    {
      id: '2',
      name: 'random',
      isGroup: true,
      memberCount: 8,
      lastMessage: 'New job opportunities po...',
      lastMessageTime: '8:45 AM',
      unreadCount: 0
    },
    {
      id: '3',
      name: 'alumni-announcements',
      isGroup: true,
      memberCount: 23,
      lastMessage: 'Anyone familiar with Rea...',
      lastMessageTime: '7:30 AM',
      unreadCount: 5
    }
  ]);

  const handleChatSelect = (chat: Chat) => {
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
      // Create new channel
      const newChannel: Chat = {
        id: Date.now().toString(), // Simple ID generation
        name: newChannelName.trim(),
        isGroup: true,
        memberCount: 1, // Start with 1 member (the creator)
        lastMessage: 'Channel created',
        lastMessageTime: new Date().toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: true 
        }),
        unreadCount: 0
      };

      // Add new channel to the list
      setChannels(prevChannels => [newChannel, ...prevChannels]);
      
      // Select the newly created channel
      setSelectedChat(newChannel);
      
      // Show success message
      alert(`Channel "${newChannelName.trim()}" created successfully!`);
      
      // Reset form and close modal
      setNewChannelName('');
      setNewChannelDescription('');
      setShowCreateChannelModal(false);
    } else {
      console.log('Channel name is empty, cannot create channel');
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
        bgcolor: '#1a1a1a',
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
            channels={channels} // Pass channels data to sidebar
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
                borderBottom: '1px solid #333',
                bgcolor: '#2a2a2a',
                gap: 1
              }}>
                <Box
                  onClick={() => setSelectedChat(null)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    cursor: 'pointer',
                    color: '#e0e0e0',
                    '&:hover': {
                      color: '#ffffff'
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
                  color: '#e0e0e0',
                  fontSize: { xs: '1.1rem', sm: '1.25rem' }
                }}
              >
                Select a conversation to start messaging
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: '#b0b0b0',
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
          bgcolor: '#2a2a2a', 
          borderBottom: '1px solid #333',
          fontWeight: 600,
          color: '#e0e0e0'
        }}>
          Create New Channel
        </DialogTitle>
        <DialogContent sx={{ pt: 3, bgcolor: '#2a2a2a' }}>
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
                  bgcolor: '#1a1a1a',
                  '& fieldset': {
                    borderColor: '#444',
                  },
                  '&:hover fieldset': {
                    borderColor: '#4c064c',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#4c064c',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: '#b0b0b0',
                },
                '& .MuiInputBase-input': {
                  color: '#e0e0e0',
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
                  bgcolor: '#1a1a1a',
                  '& fieldset': {
                    borderColor: '#444',
                  },
                  '&:hover fieldset': {
                    borderColor: '#4c064c',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#4c064c',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: '#b0b0b0',
                },
                '& .MuiInputBase-input': {
                  color: '#e0e0e0',
                },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, bgcolor: '#2a2a2a' }}>
          <Button 
            onClick={handleCloseCreateModal}
            sx={{ 
              color: '#b0b0b0',
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' }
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
              '&:disabled': { bgcolor: '#444' }
            }}
          >
            Create Channel
          </Button>
        </DialogActions>
      </Dialog>
    </ChatProvider>
  );
} 