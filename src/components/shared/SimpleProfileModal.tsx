"use client";
import React, { useEffect, useState } from 'react';
import { 
  Box, 
  Typography, 
  Avatar, 
  Divider, 
  Button, 
  IconButton,
  CircularProgress,
  Slide
} from '@mui/material';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import TwitterIcon from '@mui/icons-material/Twitter';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CloseIcon from '@mui/icons-material/Close';
import { useToast } from '@/components/UI/Toast';
import { useRouter } from 'next/navigation';
import DetailedProfileModal from './DetailedProfileModal';

interface SimpleProfileModalProps {
  open: boolean;
  onClose: () => void;
  userName: string;
}

interface UserData {
  name: string;
  avatar?: string;
  location?: string;
  position?: string;
  company?: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    email?: string;
  };
}

export default function SimpleProfileModal({ open, onClose, userName }: SimpleProfileModalProps) {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [detailedModalOpen, setDetailedModalOpen] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (open && userName) {
      fetchUserData();
    }
  }, [open, userName]);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      // For now, we'll create mock data based on the user name
      // In a real implementation, you would call an API to get user data
      const mockUserData: UserData = {
        name: userName,
        location: "San Francisco, CA",
        position: "Software Engineer",
        company: "Tech Company",
        socialLinks: {
          linkedin: `@${userName.toLowerCase().replace(' ', '')}`,
          twitter: `@${userName.toLowerCase().replace(' ', '')}`,
          email: `${userName.toLowerCase().replace(' ', '.')}@email.com`
        }
      };
      
      setUserData(mockUserData);
    } catch (error) {
      console.error('Error fetching user data:', error);
      showToast('Failed to load user profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendDM = () => {
    // Navigate to DM page with the specific user
    const encodedUserName = encodeURIComponent(userName);
    router.push(`/dms?user=${encodedUserName}`);
    onClose(); // Close the profile modal
  };

  const handleViewProfile = () => {
    setDetailedModalOpen(true);
  };

  const handleCloseDetailedModal = () => {
    setDetailedModalOpen(false);
  };

  const handleSocialLinkClick = (platform: string, handle: string) => {
    // TODO: Implement social link navigation
    console.log(`Navigate to ${platform}: ${handle}`);
    showToast(`${platform} link clicked!`, 'info');
  };

  return (
    <>
      {/* Backdrop */}
      {open && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0, 0, 0, 0.3)',
            zIndex: 1200,
            cursor: 'pointer'
          }}
          onClick={onClose}
        />
      )}
      
      {/* Side Panel */}
      <Slide direction="left" in={open} mountOnEnter unmountOnExit>
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: { xs: '100%', sm: 450, md: 500, lg: 550 },
            height: '100vh',
            bgcolor: '#fff',
            boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.12)',
            zIndex: 1300,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Header */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            p: 3, 
            borderBottom: '1px solid #f0f0f0',
            flexShrink: 0,
            bgcolor: '#fafafa'
          }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#333' }}>
              Profile
            </Typography>
            <IconButton 
              onClick={onClose} 
              size="medium"
              sx={{
                color: '#666',
                '&:hover': {
                  bgcolor: '#f0f0f0',
                  color: '#333'
                }
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Content */}
          <Box sx={{ flex: 1, overflow: 'auto', p: 4 }}>
            {loading ? (
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '100%'
              }}>
                <CircularProgress size={40} />
              </Box>
            ) : userData ? (
              <>
                {/* Profile Info */}
                <Box sx={{ textAlign: 'center', mb: 5 }}>
                  <Avatar
                    src={userData.avatar}
                    sx={{ 
                      width: 120, 
                      height: 120, 
                      bgcolor: '#4c064c', 
                      color: '#fff', 
                      fontSize: '3rem',
                      fontWeight: 600,
                      mx: 'auto',
                      mb: 3,
                      boxShadow: '0 8px 32px rgba(76, 6, 76, 0.3)',
                      border: '4px solid #fff'
                    }}
                  >
                    {userData.name[0]}
                  </Avatar>
                  
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, color: '#333' }}>
                    {userData.name}
                  </Typography>
                  
                  {userData.location && (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
                      <LocationOnIcon sx={{ fontSize: 20, color: '#666', mr: 1 }} />
                      <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>
                        {userData.location}
                      </Typography>
                    </Box>
                  )}
                  
                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Button
                      variant="outlined"
                      size="large"
                      onClick={handleSendDM}
                      sx={{ 
                        borderColor: '#4c064c', 
                        color: '#4c064c',
                        px: 4,
                        py: 1.5,
                        borderRadius: 2,
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        '&:hover': {
                          borderColor: '#4c064c',
                          backgroundColor: '#f7f2fa',
                          transform: 'translateY(-1px)',
                          boxShadow: '0 4px 12px rgba(76, 6, 76, 0.2)'
                        },
                        transition: 'all 0.2s ease'
                      }}
                    >
                      SEND DM
                    </Button>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handleViewProfile}
                      sx={{ 
                        bgcolor: '#4c064c',
                        px: 4,
                        py: 1.5,
                        borderRadius: 2,
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        '&:hover': {
                          bgcolor: '#3a054a',
                          transform: 'translateY(-1px)',
                          boxShadow: '0 4px 12px rgba(76, 6, 76, 0.3)'
                        },
                        transition: 'all 0.2s ease'
                      }}
                    >
                      VIEW PROFILE
                    </Button>
                  </Box>
                </Box>

                <Divider sx={{ my: 4, borderColor: '#e0e0e0' }} />

                {/* Current Experience */}
                <Box sx={{ mb: 5 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#333' }}>
                    Current Experience
                  </Typography>
                  <Box sx={{ 
                    p: 3, 
                    bgcolor: '#f8f9fa', 
                    borderRadius: 3,
                    border: '1px solid #e9ecef'
                  }}>
                    <Typography variant="body1" sx={{ fontWeight: 500, color: '#495057' }}>
                      {userData.position && userData.company 
                        ? `${userData.position}, ${userData.company}`
                        : 'Position, Company'
                      }
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ my: 4, borderColor: '#e0e0e0' }} />

                {/* Social Links */}
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, color: '#333' }}>
                    Social Links
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {userData.socialLinks?.linkedin && (
                      <Box 
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          p: 3, 
                          border: '1px solid #e9ecef', 
                          borderRadius: 3,
                          cursor: 'pointer',
                          bgcolor: '#fff',
                          transition: 'all 0.2s ease',
                          '&:hover': { 
                            backgroundColor: '#f8f9fa',
                            transform: 'translateX(4px)',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                          }
                        }}
                        onClick={() => handleSocialLinkClick('LinkedIn', userData.socialLinks!.linkedin!)}
                      >
                        <LinkedInIcon sx={{ color: '#0077b5', mr: 2, fontSize: 28 }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 600, color: '#333' }}>
                            LinkedIn
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {userData.socialLinks.linkedin}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                    
                    {userData.socialLinks?.twitter && (
                      <Box 
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          p: 3, 
                          border: '1px solid #e9ecef', 
                          borderRadius: 3,
                          cursor: 'pointer',
                          bgcolor: '#fff',
                          transition: 'all 0.2s ease',
                          '&:hover': { 
                            backgroundColor: '#f8f9fa',
                            transform: 'translateX(4px)',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                          }
                        }}
                        onClick={() => handleSocialLinkClick('Twitter', userData.socialLinks!.twitter!)}
                      >
                        <TwitterIcon sx={{ color: '#1da1f2', mr: 2, fontSize: 28 }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 600, color: '#333' }}>
                            Twitter
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {userData.socialLinks.twitter}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                    
                    {userData.socialLinks?.email && (
                      <Box 
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          p: 3, 
                          border: '1px solid #e9ecef', 
                          borderRadius: 3,
                          cursor: 'pointer',
                          bgcolor: '#fff',
                          transition: 'all 0.2s ease',
                          '&:hover': { 
                            backgroundColor: '#f8f9fa',
                            transform: 'translateX(4px)',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                          }
                        }}
                        onClick={() => handleSocialLinkClick('Gmail', userData.socialLinks!.email!)}
                      >
                        <EmailIcon sx={{ color: '#ea4335', mr: 2, fontSize: 28 }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 600, color: '#333' }}>
                            Gmail
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {userData.socialLinks.email}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Box>
              </>
            ) : (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h6" color="text.secondary">
                  User not found
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Slide>

      {/* Detailed Profile Modal */}
      <DetailedProfileModal
        open={detailedModalOpen}
        onClose={handleCloseDetailedModal}
        userName={userName}
      />
    </>
  );
}
