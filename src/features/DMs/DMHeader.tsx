'use client'

import React from 'react';
import { Box, Typography, Avatar, IconButton, Tooltip, Badge } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CircleIcon from '@mui/icons-material/Circle';
import { DMHeaderProps } from './DMTypes';



const DMHeader: React.FC<DMHeaderProps> = ({ name, avatarUrl, isOnline, lastSeen }) => {
  const handleMoreClick = () => {
    // TODO: Implement more options menu
    console.log('More options clicked');
  };

  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      px: 3,
      py: 2,
      borderBottom: '1px solid #eee',
      bgcolor: '#fff',
      minHeight: 72
    }}>
      {/* Left side - User info */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ position: 'relative' }}>
          <Avatar 
            src={avatarUrl}
            sx={{ 
              width: 48, 
              height: 48, 
              bgcolor: '#4c064c',
              color: '#fff',
              fontWeight: 600,
              fontSize: '1.2rem'
            }}
          >
            {name[0]}
          </Avatar>
          {/* Online status indicator */}
          <CircleIcon 
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              fontSize: '14px',
              color: isOnline ? '#4caf50' : '#ccc',
              bgcolor: '#fff',
              borderRadius: '50%',
              border: '2px solid #fff'
            }}
          />
        </Box>
        
        <Box>
          <Typography sx={{
            fontSize: '1.1rem',
            fontWeight: 600,
            color: '#4c064c',
            lineHeight: 1.2
          }}>
            {name}
          </Typography>
          <Typography sx={{
            fontSize: '0.8rem',
            color: isOnline ? '#4caf50' : '#666',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 0.5
          }}>
            <CircleIcon sx={{ fontSize: '8px' }} />
            {isOnline ? 'Online' : lastSeen || 'Offline'}
          </Typography>
        </Box>
      </Box>

      {/* Right side - Actions */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Tooltip title="More options">
          <IconButton
            size="small"
            onClick={handleMoreClick}
            sx={{
              color: '#666',
              '&:hover': {
                bgcolor: 'rgba(76, 6, 76, 0.1)',
                color: '#4c064c',
              }
            }}
          >
            <MoreVertIcon />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default DMHeader;
