'use client'

import React from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import { DMHeaderProps } from './DMTypes';

const DMHeader: React.FC<DMHeaderProps> = ({ name, avatarUrl }) => {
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
        
        <Box>
          <Typography sx={{
            fontSize: '1.1rem',
            fontWeight: 600,
            color: '#4c064c',
            lineHeight: 1.2
          }}>
            {name}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default DMHeader;
