'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import FluidLoader from './FluidLoader';

interface LoadingOverlayProps {
  size?: number; // pixel value, default: 60
  message?: string;
  showBackdrop?: boolean; // default: false
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ 
  size = 60, 
  message = "Loading...", 
  showBackdrop = false 
}) => {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: showBackdrop ? 'rgba(255, 255, 255, 0.8)' : 'transparent',
        backdropFilter: showBackdrop ? 'blur(4px)' : 'none',
        zIndex: 1000,
        gap: 2,
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <FluidLoader size={size} />
      </Box>
      {message && (
        <Typography
          variant="body2"
          sx={{
            color: 'var(--text-secondary)',
            fontWeight: 500,
            textAlign: 'center',
            mt: 1,
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default LoadingOverlay; 