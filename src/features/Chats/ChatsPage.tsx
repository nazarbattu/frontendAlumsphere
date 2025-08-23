'use client'

import React from 'react';
import { Box, Typography } from '@mui/material';
import { ChatProvider } from '@/contexts/ChatContext';
import ChatPanel from './ChatPanel';
import ChatSidebar from './ChatSidebar';

export default function ChatsPage() {
  const [selectedChat, setSelectedChat] = React.useState<any>(null);

  const handleChatSelect = (chat: any) => {
    setSelectedChat(chat);
  };

  const handleFilterClick = () => {
    // TODO: Implement filter functionality
    console.log('Filter clicked');
  };

  const handleNewChatClick = () => {
    // TODO: Implement new chat functionality
    console.log('New chat clicked');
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
                Select a conversation to start chatting
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: '#999',
                  fontSize: { xs: '0.8rem', sm: '0.875rem' }
                }}
              >
                Choose from the conversations on the left
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </ChatProvider>
  );
} 