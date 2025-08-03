'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Avatar,
  Fade,
  ThemeProvider,
} from '@mui/material';
import {
  People,
  Work,
  Event,
  Article,
  Message,
  School,
  Business,
  TrendingUp,
} from '@mui/icons-material';
import { muiTheme } from '@/lib/muiTheme';

export default function LandingPage() {
  const router = useRouter();
  const [animateFeatures, setAnimateFeatures] = useState(false);
  const [animateTrustedBy, setAnimateTrustedBy] = useState(false);

  const features = [
    {
      icon: <People sx={{ fontSize: 40, color: 'var(--primary)' }} />,
      title: 'Alumni Networking',
      description: 'Connect with fellow alumni, share experiences, and build meaningful professional relationships.',
    },
    {
      icon: <Work sx={{ fontSize: 40, color: 'var(--primary)' }} />,
      title: 'Job Opportunities',
      description: 'Discover career opportunities posted by alumni and companies in your network.',
    },
    {
      icon: <Event sx={{ fontSize: 40, color: 'var(--primary)' }} />,
      title: 'Event Management',
      description: 'Organize and attend alumni events, reunions, and professional meetups.',
    },
    {
      icon: <Article sx={{ fontSize: 40, color: 'var(--primary)' }} />,
      title: 'Blog Platform',
      description: 'Share insights, experiences, and knowledge through our comprehensive blogging system.',
    },
    {
      icon: <Message sx={{ fontSize: 40, color: 'var(--primary)' }} />,
      title: 'Direct Messaging',
      description: 'Private conversations with alumni for mentorship, collaboration, and networking.',
    },
    {
      icon: <School sx={{ fontSize: 40, color: 'var(--primary)' }} />,
      title: 'Academic Support',
      description: 'Get guidance from alumni who have walked the same academic path.',
    },
    {
      icon: <Business sx={{ fontSize: 40, color: 'var(--primary)' }} />,
      title: 'Professional Development',
      description: 'Access resources, workshops, and mentorship programs for career growth.',
    },
    {
      icon: <TrendingUp sx={{ fontSize: 40, color: 'var(--primary)' }} />,
      title: 'Career Growth',
      description: 'Track your professional journey and connect with mentors in your field.',
    },
  ];

  const clientLogos = [
    { name: 'Tech University', initials: 'TU' },
    { name: 'Innovation Institute', initials: 'II' },
    { name: 'Global Academy', initials: 'GA' },
    { name: 'Digital College', initials: 'DC' },
    { name: 'Future University', initials: 'FU' },
    { name: 'Smart Institute', initials: 'SI' },
  ];

  useEffect(() => {
    // Staggered animation sequence
    const featuresTimer = setTimeout(() => setAnimateFeatures(true), 300);
    const trustedByTimer = setTimeout(() => setAnimateTrustedBy(true), 600);

    return () => {
      clearTimeout(featuresTimer);
      clearTimeout(trustedByTimer);
    };
  }, []);

  return (
    <ThemeProvider theme={muiTheme}>
      <Box sx={{
        minHeight: '100vh',
        background: 'var(--primary)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.03"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          zIndex: 0,
        }
      }}>
        {/* Header */}
        <Container maxWidth="lg" sx={{ 
          position: 'relative', 
          zIndex: 1,
          pt: { xs: 4, sm: 6, md: 8 }, 
          pb: { xs: 2, sm: 3, md: 4 } 
        }}>
          <Fade in timeout={200}>
            <Card sx={{ 
              width: '100%', 
              maxWidth: 800,
              borderRadius: 4,
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              mb: { xs: 4, sm: 6, md: 8 },
              mx: 'auto',
              display: 'block',
            }}>
              <CardContent sx={{ p: { xs: 4, sm: 5, md: 6 }, textAlign: 'center' }}>
                <Typography 
                  variant="h2" 
                  component="h1" 
                  sx={{ 
                    fontWeight: 'bold',
                    color: 'var(--primary)',
                    mb: { xs: 1.5, sm: 2 },
                    fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem', lg: '3.5rem' },
                    lineHeight: { xs: 1.2, sm: 1.3, md: 1.4 },
                  }}
                >
                  Welcome to AlumSphere
                </Typography>
                <Typography 
                  variant="h5" 
                  sx={{ 
                    mb: { xs: 3, sm: 4 }, 
                    maxWidth: { xs: '100%', sm: 500, md: 600 }, 
                    mx: 'auto',
                    fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' },
                    lineHeight: { xs: 1.4, sm: 1.5, md: 1.6 },
                    px: { xs: 2, sm: 0 },
                    color: 'var(--accent)',
                    fontWeight: 500,
                  }}
                >
                  Connect, collaborate, and grow with your alumni network. 
                  Join thousands of professionals building meaningful relationships.
                </Typography>
                
                {/* Login Button */}
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => router.push('/login')}
                  sx={{
                    borderColor: 'var(--primary)',
                    color: 'var(--primary)',
                    '&:hover': {
                      borderColor: 'var(--accent)',
                      backgroundColor: 'rgba(51, 5, 54, 0.04)',
                    },
                    px: { xs: 3, sm: 4 },
                    py: { xs: 1, sm: 1.5 },
                    borderRadius: 2,
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  }}
                >
                  Sign In
                </Button>
              </CardContent>
            </Card>
          </Fade>
        </Container>

        {/* Features Section */}
        <Container maxWidth="lg" sx={{ 
          position: 'relative', 
          zIndex: 1,
          py: { xs: 4, sm: 6, md: 8 } 
        }}>
          <Fade in={animateFeatures} timeout={400}>
            <Typography 
              variant="h3" 
              component="h2" 
              sx={{ 
                textAlign: 'center', 
                mb: { xs: 3, sm: 4, md: 6 },
                fontWeight: 'bold',
                color: 'rgba(255, 255, 255, 0.95)',
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
                lineHeight: { xs: 1.3, sm: 1.4, md: 1.5 },
                transform: animateFeatures ? 'translateY(0)' : 'translateY(20px)',
                opacity: animateFeatures ? 1 : 0,
                transition: 'transform 0.4s ease, opacity 0.4s ease',
              }}
            >
              Platform Features
            </Typography>
          </Fade>
        
          <Box sx={{ 
            display: 'flex',
            flexWrap: 'wrap',
            gap: { xs: 2, sm: 3, md: 4 },
            justifyContent: 'center',
            '& > *': {
              flex: { 
                xs: '1 1 100%', 
                sm: '1 1 calc(50% - 12px)', 
                md: '1 1 calc(33.333% - 16px)',
                lg: '1 1 calc(25% - 18px)',
                xl: '1 1 calc(20% - 16px)'
              },
              minWidth: { xs: '100%', sm: '280px', md: '300px', lg: '250px' },
              maxWidth: { xs: '100%', sm: '400px', md: '350px', lg: '300px' },
              height: { xs: 'auto', sm: '280px', md: '300px', lg: '280px' },
            },
          }}>
            {features.map((feature, index) => (
              <Fade in={animateFeatures} timeout={400 + index * 100} key={index}>
                <Card 
                  sx={{ 
                    height: '100%',
                    minHeight: { xs: '200px', sm: '280px', md: '300px', lg: '280px' },
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 60px rgba(51, 5, 54, 0.25)',
                    },
                    borderRadius: 4,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <CardContent sx={{ 
                    p: { xs: 2, sm: 2.5, md: 3 }, 
                    textAlign: 'center',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <Box sx={{ 
                      mb: { xs: 1.5, sm: 2 },
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      minHeight: { xs: '40px', sm: '50px', md: '60px' },
                    }}>
                      {feature.icon}
                    </Box>
                    <Typography 
                      variant="h6" 
                      component="h3" 
                      sx={{ 
                        mb: { xs: 1.5, sm: 2 },
                        fontWeight: 'bold',
                        color: 'var(--primary)',
                        fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                        textAlign: 'center',
                        lineHeight: 1.3,
                      }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        lineHeight: 1.6,
                        fontSize: { xs: '0.875rem', sm: '0.9rem', md: '1rem' },
                        color: 'var(--accent)',
                        fontWeight: 400,
                        textAlign: 'center',
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Fade>
            ))}
          </Box>
        </Container>

        {/* Trusted By Section */}
        <Container maxWidth="lg" sx={{ 
          position: 'relative', 
          zIndex: 1,
          py: { xs: 4, sm: 6, md: 8 } 
        }}>
          <Fade in={animateTrustedBy} timeout={500}>
            <Typography 
              variant="h4" 
              component="h2" 
              sx={{ 
                textAlign: 'center', 
                mb: { xs: 3, sm: 4, md: 6 },
                fontWeight: 'bold',
                color: 'rgba(255, 255, 255, 0.95)',
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
                lineHeight: { xs: 1.3, sm: 1.4, md: 1.5 },
                transform: animateTrustedBy ? 'translateY(0)' : 'translateY(20px)',
                opacity: animateTrustedBy ? 1 : 0,
                transition: 'transform 0.5s ease, opacity 0.5s ease',
              }}
            >
              Trusted By Leading Institutions
            </Typography>
          </Fade>
        
          <Box sx={{ 
            display: 'flex',
            flexWrap: 'wrap',
            gap: { xs: 2, sm: 3, md: 4 },
            justifyContent: 'center',
            alignItems: 'stretch',
            '& > *': {
              flex: { 
                xs: '1 1 calc(50% - 8px)', 
                sm: '1 1 calc(33.333% - 12px)', 
                md: '1 1 calc(25% - 12px)',
                lg: '1 1 calc(16.666% - 16px)',
                xl: '1 1 calc(14.285% - 16px)'
              },
              minWidth: { xs: '120px', sm: '140px', md: '160px', lg: '140px' },
              maxWidth: { xs: '180px', sm: '200px', md: '220px', lg: '200px' },
              height: { xs: '140px', sm: '160px', md: '180px', lg: '160px' },
            },
          }}>
            {clientLogos.map((client, index) => (
              <Fade in={animateTrustedBy} timeout={600 + index * 100} key={index}>
                <Card 
                  sx={{ 
                    height: '100%',
                    minHeight: { xs: '140px', sm: '160px', md: '180px', lg: '160px' },
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 4,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                      transform: 'scale(1.05)',
                      boxShadow: '0 20px 60px rgba(51, 5, 54, 0.25)',
                    },
                  }}
                >
                  <CardContent sx={{ 
                    p: { xs: 1.5, sm: 2 }, 
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1,
                  }}>
                    <Avatar 
                      sx={{ 
                        width: { xs: 50, sm: 60, md: 70, lg: 60 }, 
                        height: { xs: 50, sm: 60, md: 70, lg: 60 }, 
                        mb: { xs: 1, sm: 1.5, md: 2 },
                        background: 'var(--primary)',
                        fontSize: { xs: '1rem', sm: '1.2rem', md: '1.4rem', lg: '1.2rem' },
                        fontWeight: 'bold',
                        boxShadow: '0 4px 16px rgba(51, 5, 54, 0.3)',
                      }}
                    >
                      {client.initials}
                    </Avatar>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        textAlign: 'center',
                        fontWeight: 'medium',
                        color: 'var(--primary)',
                        fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.8rem', lg: '0.75rem' },
                        lineHeight: 1.2,
                        maxWidth: '100%',
                        wordBreak: 'break-word',
                      }}
                    >
                      {client.name}
                    </Typography>
                  </CardContent>
                </Card>
              </Fade>
            ))}
          </Box>
        </Container>

        {/* Footer */}
        <Container maxWidth="lg" sx={{ 
          position: 'relative', 
          zIndex: 1,
          py: { xs: 3, sm: 4, md: 6 } 
        }}>
          <Card sx={{ 
            borderRadius: 4,
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }}>
            <CardContent sx={{ 
              p: { xs: 2, sm: 3, md: 4 },
              textAlign: 'center',
            }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  color: 'var(--primary)',
                  fontWeight: 'medium',
                }}
              >
                © 2025 AlumSphere. All rights reserved.
              </Typography>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </ThemeProvider>
  );
} 