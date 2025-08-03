'use client';

import React, { useEffect, useState } from 'react';
import { Box, Typography, keyframes } from '@mui/material';

interface FluidLoaderProps {
  isVisible: boolean;
  message?: string;
}

const morphingAnimation = keyframes`
  0% {
    border-radius: 60% 40% 30% 70%/60% 30% 70% 40%;
    background: linear-gradient(45deg, var(--primary), var(--accent));
  }
  25% {
    border-radius: 30% 60% 70% 40%/50% 60% 30% 60%;
    background: linear-gradient(45deg, var(--accent), var(--primary));
  }
  50% {
    border-radius: 40% 30% 60% 70%/70% 40% 30% 60%;
    background: linear-gradient(45deg, var(--primary), var(--accent));
  }
  75% {
    border-radius: 70% 40% 30% 60%/60% 70% 40% 30%;
    background: linear-gradient(45deg, var(--accent), var(--primary));
  }
  100% {
    border-radius: 60% 40% 30% 70%/60% 30% 70% 40%;
    background: linear-gradient(45deg, var(--primary), var(--accent));
  }
`;

const pulseAnimation = keyframes`
  0%, 100% {
    opacity: 0.9;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 0.6;
    transform: translate(-50%, -50%) scale(1.15);
  }
`;

const glowAnimation = keyframes`
  0%, 100% {
    box-shadow: 0 0 20px rgba(173, 93, 185, 0.4), 0 0 40px rgba(51, 5, 54, 0.2);
  }
  50% {
    box-shadow: 0 0 30px rgba(173, 93, 185, 0.6), 0 0 60px rgba(51, 5, 54, 0.4);
  }
`;

export default function FluidLoader({ isVisible, message = 'Loading...' }: FluidLoaderProps) {
  const [circles, setCircles] = useState<Array<{
    id: number;
    size: number;
    animationDelay: number;
    pulseDelay: number;
    glowDelay: number;
  }>>([]);

  useEffect(() => {
    if (isVisible) {
      // Generate centered circles with increasing size
      const newCircles = Array.from({ length: 3 }, (_, index) => ({
        id: index,
        size: 80 + (index * 50), // 80, 130, 180
        animationDelay: index * 0.4, // Staggered animation delays
        pulseDelay: index * 0.3, // Staggered pulse delays
        glowDelay: index * 0.2, // Staggered glow delays
      }));
      setCircles(newCircles);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, var(--primary) 0%, #1a001a 50%, var(--primary) 100%)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        overflow: 'hidden',
      }}
    >
      {/* Centered morphing circles container */}
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '300px',
          height: '300px',
          mb: 2, // Reduced gap between circles and message
        }}
      >
        {circles.map((circle) => (
          <Box
            key={circle.id}
            sx={{
              position: 'absolute',
              width: `${circle.size}px`,
              height: `${circle.size}px`,
              animation: `${morphingAnimation} 4s cubic-bezier(0.4, 0, 0.2, 1) infinite`,
              animationDelay: `${circle.animationDelay}s`,
              boxShadow: '0 8px 32px rgba(51, 5, 54, 0.4)',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: `${circle.size * 0.45}px`,
                height: `${circle.size * 0.45}px`,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.8))',
                animation: `${pulseAnimation} 2s cubic-bezier(0.4, 0, 0.2, 1) infinite`,
                animationDelay: `${circle.pulseDelay}s`,
                boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.1)',
              },
              '&::after': {
                content: '""',
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: `${circle.size * 0.8}px`,
                height: `${circle.size * 0.8}px`,
                borderRadius: '50%',
                border: '2px solid rgba(173, 93, 185, 0.3)',
                animation: `${glowAnimation} 3s ease-in-out infinite`,
                animationDelay: `${circle.glowDelay}s`,
              },
            }}
          />
        ))}
      </Box>

      {/* Loading message below circles */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1, // Reduced gap between text and loading bar
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 'bold',
            color: '#ffffff',
            textShadow: '0 2px 8px rgba(0,0,0,0.5), 0 0 20px rgba(173, 93, 185, 0.3)',
            animation: 'fadeInOut 3s ease-in-out infinite',
            textAlign: 'center',
            letterSpacing: '0.5px',
          }}
        >
          {message}
        </Typography>
        
        {/* Enhanced loading bar */}
        <Box
          sx={{
            width: '80px',
            height: '6px',
            backgroundColor: 'rgba(173, 93, 185, 0.3)',
            borderRadius: '3px',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: '-100%',
              width: '100%',
              height: '100%',
              background: 'linear-gradient(90deg, var(--primary), var(--accent))',
              borderRadius: '3px',
              animation: 'loadingBar 2s cubic-bezier(0.4, 0, 0.2, 1) infinite',
            },
          }}
        />
      </Box>
    </Box>
  );
} 