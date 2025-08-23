'use client'

import React from 'react';
import { Box, Typography } from '@mui/material';
import { ChatProvider } from '@/contexts/ChatContext';
import DMPanel from './DMPanel';
import DMSidebar from './DMSidebar';
import { DirectMessage } from './DMTypes';

export default function DMsPage() {
  const [selectedDM, setSelectedDM] = React.useState<DirectMessage | null>(null);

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
            xs: selectedDM ? '0px' : '100%', // Mobile: full width when no DM, hidden when DM selected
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
        <Box sx={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          minWidth: 0, // Allows flex item to shrink below content size
          position: 'relative'
        }}>
          {selectedDM ? (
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
                  onClick={() => setSelectedDM(null)}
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
                    Back to DMs
                  </Typography>
                </Box>
              </Box>
              <DMPanel
                name={selectedDM.name}
                avatarUrl={selectedDM.avatarUrl}
                isOnline={selectedDM.isOnline}
                lastSeen={selectedDM.lastSeen}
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
                Choose from your direct messages on the left
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </ChatProvider>
  );
}
