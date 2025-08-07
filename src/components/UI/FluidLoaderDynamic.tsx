'use client';

import React, { useEffect, useState } from 'react';
import { Box, Typography, keyframes } from '@mui/material';

interface FluidLoaderDynamicProps {
  isVisible: boolean;
  size?: number; // Default: 60
  showOverlay?: boolean; // Default: false
  message?: string; // Default: "Loading..."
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

const loadingBarAnimation = keyframes`
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
`;

const fadeInOutAnimation = keyframes`
  0%, 100% {
    opacity: 0.8;
  }
  50% {
    opacity: 1;
  }
`;

export default function FluidLoaderDynamic({ 
  isVisible, 
  size = 60, 
  showOverlay = false, 
  message = "Loading..." 
}: FluidLoaderDynamicProps) {
  const [circles, setCircles] = useState<Array<{
    id: number;
    size: number;
    animationDelay: number;
    pulseDelay: number;
    glowDelay: number;
  }>>([]);

  useEffect(() => {
    // Always calculate circles when size changes, but only show when isVisible
    const baseSize = size;
    const newCircles = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      size: baseSize + (index * (baseSize * 0.625)), // Proportional scaling
      animationDelay: index * 0.4, // Staggered animation delays
      pulseDelay: index * 0.3, // Staggered pulse delays
      glowDelay: index * 0.2, // Staggered glow delays
    }));
    setCircles(newCircles);
  }, [size]); // Only depend on size, not isVisible

  if (!isVisible) return null;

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
        backgroundColor: showOverlay ? 'rgba(255, 255, 255, 0.95)' : 'transparent',
        backdropFilter: showOverlay ? 'blur(8px)' : 'none',
        zIndex: 1000,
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
          width: `${size * 5}px`, // Proportional container width
          height: `${size * 2}px`, // Further reduced height to minimize gap
          mb: 3, // 24px gap (3 * 8px = 24px)
        }}
      >
        {circles.map((circle) => (
          <Box
            key={circle.id}
            sx={{
              position: 'absolute',
              width: `${circle.size}px`,
              height: `${circle.size}px`,
              borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%', // Initial border-radius
              background: 'linear-gradient(45deg, var(--primary), var(--accent))',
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

      {/* Loading message only */}
      <Typography
        variant="h6"
        sx={{
          fontWeight: 'bold',
          color: showOverlay ? 'var(--text-primary)' : 'var(--primary)',
          textShadow: showOverlay ? 'none' : '0 2px 8px rgba(0,0,0,0.5), 0 0 20px rgba(173, 93, 185, 0.3)',
          animation: `${fadeInOutAnimation} 3s ease-in-out infinite`,
          textAlign: 'center',
          letterSpacing: '0.5px',
          fontSize: { xs: '0.9rem', sm: '1rem' },
          mt: 0, // No margin top
        }}
      >
        {message}
      </Typography>
    </Box>
  );
}
