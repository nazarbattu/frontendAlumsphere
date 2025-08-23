'use client';

import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface ErrorOverlayProps {
  message: string;
  retry?: () => void;
  illustration?: React.ReactNode;
}

const ErrorOverlay: React.FC<ErrorOverlayProps> = ({ 
  message, 
  retry, 
  illustration 
}) => {
  const defaultIllustration = (
    <Box
      sx={{
        width: 80,
        height: 80,
        borderRadius: '50%',
        bgcolor: '#ffebee',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2,
      }}
    >
      <ErrorOutlineIcon 
        sx={{ 
          fontSize: 40, 
          color: '#d32f2f' 
        }} 
      />
    </Box>
  );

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
        backgroundColor: 'transparent',
        zIndex: 1000,
        gap: 2,
        p: 3,
      }}
    >
      {illustration || defaultIllustration}
      
      <Typography
        variant="h6"
        sx={{
          color: '#d32f2f',
          fontWeight: 600,
          textAlign: 'center',
          mb: 1,
        }}
      >
        Oops! Something went wrong
      </Typography>
      
      <Typography
        variant="body2"
        sx={{
          color: 'var(--text-secondary)',
          textAlign: 'center',
          mb: 3,
          maxWidth: 300,
        }}
      >
        {message}
      </Typography>
      
      {retry && (
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={retry}
          sx={{
            borderColor: '#d32f2f',
            color: '#d32f2f',
            '&:hover': {
              borderColor: '#c62828',
              backgroundColor: 'rgba(211, 47, 47, 0.05)',
            },
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          Try Again
        </Button>
      )}
    </Box>
  );
};

export default ErrorOverlay; 