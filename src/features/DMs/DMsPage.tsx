'use client'

import React from 'react';
import { Box, Typography } from '@mui/material';
import { useSearchParams } from 'next/navigation';
import { ChatProvider } from '@/contexts/ChatContext';
import DMPanel from './DMPanel';
import DMSidebar from './DMSidebar';
import { DirectMessage } from './DMTypes';

export default function DMsPage() {
  const [selectedDM, setSelectedDM] = React.useState<DirectMessage | null>(null);
  const searchParams = useSearchParams();

  const handleDMSelect = (dm: DirectMessage) => {
    setSelectedDM(dm);
  };

  const handleFilterClick = () => {
    // TODO: Implement filter functionality
    console.log('Filter clicked');
  };

  const handleNewDMClick = () => {
    // TODO: Implement new DM functionality
    console.log('New DM clicked');
  };

  // Handle URL parameter for auto-selecting a DM
  React.useEffect(() => {
    const userParam = searchParams.get('user');
    if (userParam) {
      const decodedUserName = decodeURIComponent(userParam);
      
      // Find the DM in the mock data (in a real app, this would be fetched from API)
      const mockDMs: DirectMessage[] = [
        {
          id: '1',
          name: 'Alice Johnson',
          isOnline: true,
          lastMessage: 'Thanks Alice! Excited to be here.',
          lastMessageTime: '9:05 AM',
          unreadCount: 1,
          avatarUrl: '/avatars/alice.jpg'
        },
        {
          id: '2',
          name: 'Bob Smith',
          isOnline: false,
          lastSeen: '2 hours ago',
          lastMessage: 'How is everyone doing?',
          lastMessageTime: '9:05 AM',
          unreadCount: 0,
          avatarUrl: '/avatars/bob.jpg'
        },
        {
          id: '3',
          name: 'Sarah Wilson',
          isOnline: true,
          lastMessage: 'See you at the meetup!',
          lastMessageTime: 'Yesterday',
          unreadCount: 0,
          avatarUrl: '/avatars/sarah.jpg'
        }
      ];

      const targetDM = mockDMs.find(dm => 
        dm.name.toLowerCase() === decodedUserName.toLowerCase()
      );

      if (targetDM) {
        setSelectedDM(targetDM);
      }
    }
  }, [searchParams]);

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
        {/* DM Sidebar - Responsive */}
        <Box sx={{
          width: {
            xs: selectedDM ? '0px' : '100%',
            sm: selectedDM ? '0px' : '100%', // Small tablets: same as mobile
            md: '320px', // Desktop: fixed width
            lg: '360px', // Large desktop: slightly wider
          },
          minWidth: {
            xs: selectedDM ? '0px' : '280px',
            sm: selectedDM ? '0px' : '300px',
            md: '320px',
            lg: '360px',
          },
          transition: 'width 0.3s ease, min-width 0.3s ease',
          overflow: 'hidden',
          display: {
            xs: selectedDM ? 'none' : 'block', // Mobile: hide sidebar when DM is selected
            sm: selectedDM ? 'none' : 'block', // Small tablets: hide sidebar when DM is selected
            md: 'block', // Desktop: always show
          }
        }}>
          <DMSidebar
            selectedDMId={selectedDM?.id}
            onDMSelect={handleDMSelect}
            onFilterClick={handleFilterClick}
            onNewDMClick={handleNewDMClick}
          />
        </Box>

        {/* DM Panel - Responsive */}
        <Box
          sx={{
            flex: 1,
            display: {
              xs: selectedDM ? 'block' : 'none', // Mobile: show panel only when DM is selected
              sm: selectedDM ? 'block' : 'none', // Small tablets: show panel only when DM is selected
              md: 'block', // Desktop: always show
            },
            minWidth: 0, // Important for flex child to shrink properly
            position: 'relative'
          }}
        >
          {selectedDM ? (
            <DMPanel
              name={selectedDM.name}
              avatarUrl={selectedDM.avatarUrl}
              isOnline={selectedDM.isOnline}
              lastSeen={selectedDM.lastSeen}
            />
          ) : (
            // Empty state when no DM is selected (desktop only)
            <Box sx={{
              display: {
                xs: 'none',
                sm: 'none',
                md: 'flex'
              },
              height: '100%',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#fff',
              borderRadius: 0,
              boxShadow: 0
            }}>
              <Box sx={{ textAlign: 'center', p: 4 }}>
                <Typography variant="h5" sx={{ 
                  color: '#666', 
                  mb: 2,
                  fontWeight: 500
                }}>
                  Select a conversation
                </Typography>
                <Typography variant="body1" sx={{ 
                  color: '#999',
                  maxWidth: 300
                }}>
                  Choose a direct message from the sidebar to start chatting
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </ChatProvider>
  );
}
