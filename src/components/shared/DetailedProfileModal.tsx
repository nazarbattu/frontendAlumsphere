"use client";
import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Avatar, Divider, Button, Dialog, DialogContent, IconButton,
  CircularProgress, Tabs, Tab, Card, CardContent
} from '@mui/material';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import TwitterIcon from '@mui/icons-material/Twitter';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CloseIcon from '@mui/icons-material/Close';
import BusinessIcon from '@mui/icons-material/Business';
import SchoolIcon from '@mui/icons-material/School';
import { useToast } from '@/components/UI/Toast';
import { useRouter } from 'next/navigation';

interface DetailedProfileModalProps {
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
  experience?: Array<{
    company: string;
    position: string;
    duration: string;
  }>;
  education?: Array<{
    institution: string;
    degree: string;
    field: string;
    duration: string;
  }>;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

export default function DetailedProfileModal({ open, onClose, userName }: DetailedProfileModalProps) {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [tabValue, setTabValue] = useState(0);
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
      // Mock data - in real app, fetch from API
      const mockUserData: UserData = {
        name: userName,
        location: "San Francisco, CA",
        position: "Senior Developer",
        company: "TechCorp Solutions",
        socialLinks: {
          linkedin: `@${userName.toLowerCase().replace(' ', '')}`,
          twitter: `@${userName.toLowerCase().replace(' ', '')}`,
          email: `${userName.toLowerCase().replace(' ', '.')}@example.com`
        },
        experience: [
          {
            company: "TechCorp Solutions",
            position: "Senior Developer",
            duration: "2022 - Present"
          },
          {
            company: "StartupX",
            position: "Full Stack Developer",
            duration: "2020 - 2022"
          }
        ],
        education: [
          {
            institution: "Stanford University",
            degree: "Bachelor's",
            field: "Computer Science",
            duration: "2016 - 2020"
          }
        ]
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

  const handleSocialLinkClick = (platform: string, handle: string) => {
    // TODO: Implement social link navigation
    console.log(`Navigate to ${platform}: ${handle}`);
    showToast(`${platform} link clicked!`, 'info');
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxWidth: 900,
          width: '100%',
          bgcolor: '#fff',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)'
        }
      }}
    >
      <DialogContent sx={{ p: 0, position: 'relative' }}>
        {loading ? (
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            p: 8 
          }}>
            <CircularProgress size={40} />
          </Box>
        ) : userData ? (
          <>
            {/* Header */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              p: 3, 
              borderBottom: '1px solid #e0e0e0'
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

            {/* User Overview Section */}
            <Box sx={{ 
              p: 4, 
              bgcolor: '#f7f2fa',
              borderBottom: '1px solid #e0e0e0'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 4 }}>
                {/* Avatar */}
                <Avatar
                  src={userData.avatar}
                  sx={{ 
                    width: 120, 
                    height: 120, 
                    bgcolor: '#4c064c', 
                    color: '#fff', 
                    fontSize: '3rem',
                    fontWeight: 600,
                    flexShrink: 0,
                    borderRadius: 2
                  }}
                >
                  {userData.name[0]}
                </Avatar>

                {/* User Info - Center */}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: '#333' }}>
                    {userData.name}
                  </Typography>
                  <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
                    {userData.position} @ {userData.company}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <LocationOnIcon sx={{ fontSize: 18, color: '#666', mr: 1 }} />
                    <Typography variant="body1" color="text.secondary">
                      {userData.location}
                    </Typography>
                  </Box>
                </Box>

                {/* Action Buttons - Right */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
                  <Button
                    variant="contained"
                    size="medium"
                    onClick={handleSendDM}
                    sx={{ 
                      bgcolor: '#4c064c',
                      px: 3,
                      py: 1.5,
                      borderRadius: 2,
                      fontWeight: 600,
                      '&:hover': {
                        bgcolor: '#3a054a'
                      }
                    }}
                  >
                    SEND DM
                  </Button>
                </Box>
              </Box>

              {/* Social Links - Horizontal Layout */}
              <Box sx={{ mt: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#333' }}>
                  SOCIAL LINKS
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                  {userData.socialLinks?.linkedin && (
                    <Box 
                      sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        p: 2, 
                        cursor: 'pointer',
                        borderRadius: 2,
                        border: '1px solid #e0e0e0',
                        bgcolor: '#fff',
                        minWidth: 200,
                        transition: 'all 0.2s ease',
                        '&:hover': { 
                          backgroundColor: '#f8f9fa',
                          borderColor: '#0077b5'
                        }
                      }}
                      onClick={() => handleSocialLinkClick('LinkedIn', userData.socialLinks!.linkedin!)}
                    >
                      <LinkedInIcon sx={{ color: '#0077b5', mr: 1.5, fontSize: 20 }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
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
                        p: 2, 
                        cursor: 'pointer',
                        borderRadius: 2,
                        border: '1px solid #e0e0e0',
                        bgcolor: '#fff',
                        minWidth: 200,
                        transition: 'all 0.2s ease',
                        '&:hover': { 
                          backgroundColor: '#f8f9fa',
                          borderColor: '#1da1f2'
                        }
                      }}
                      onClick={() => handleSocialLinkClick('Twitter', userData.socialLinks!.twitter!)}
                    >
                      <TwitterIcon sx={{ color: '#1da1f2', mr: 1.5, fontSize: 20 }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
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
                        p: 2, 
                        cursor: 'pointer',
                        borderRadius: 2,
                        border: '1px solid #e0e0e0',
                        bgcolor: '#fff',
                        minWidth: 200,
                        transition: 'all 0.2s ease',
                        '&:hover': { 
                          backgroundColor: '#f8f9fa',
                          borderColor: '#ea4335'
                        }
                      }}
                      onClick={() => handleSocialLinkClick('Email', userData.socialLinks!.email!)}
                    >
                      <EmailIcon sx={{ color: '#ea4335', mr: 1.5, fontSize: 20 }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#333' }}>
                          Email
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {userData.socialLinks.email}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>

            {/* Tabs */}
            <Box sx={{ borderBottom: '1px solid #e0e0e0' }}>
              <Tabs 
                value={tabValue} 
                onChange={handleTabChange}
                sx={{
                  px: 4,
                  '& .MuiTab-root': {
                    fontWeight: 600,
                    fontSize: '1rem',
                    textTransform: 'none',
                    minHeight: 60,
                    flex: 1,
                    '&.Mui-selected': {
                      color: '#4c064c'
                    }
                  },
                  '& .MuiTabs-indicator': {
                    backgroundColor: '#4c064c',
                    height: 3
                  }
                }}
              >
                <Tab label="ABOUT" />
                <Tab label="POSTS" />
                <Tab label="JOB POSTINGS" />
              </Tabs>
            </Box>

            {/* Tab Content */}
            <Box sx={{ minHeight: 400 }}>
              {/* ABOUT Tab */}
              <TabPanel value={tabValue} index={0}>
                <Box sx={{ px: 4 }}>
                  {/* Experience Section */}
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, color: '#333' }}>
                      Experience
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {userData.experience?.map((exp, index) => (
                        <Box key={index} sx={{ 
                          display: 'flex', 
                          alignItems: 'flex-start', 
                          gap: 2,
                          p: 2,
                          borderRadius: 2,
                          '&:hover': { backgroundColor: '#f8f9fa' }
                        }}>
                          <BusinessIcon sx={{ color: '#4c064c', mt: 0.5, fontSize: 24 }} />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                              {exp.company}
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#666' }}>
                              {exp.position}
                            </Typography>
                          </Box>
                          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                            {exp.duration}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>

                  {/* Education Section */}
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, color: '#333' }}>
                      Education
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {userData.education?.map((edu, index) => (
                        <Box key={index} sx={{ 
                          display: 'flex', 
                          alignItems: 'flex-start', 
                          gap: 2,
                          p: 2,
                          borderRadius: 2,
                          '&:hover': { backgroundColor: '#f8f9fa' }
                        }}>
                          <SchoolIcon sx={{ color: '#4c064c', mt: 0.5, fontSize: 24 }} />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                              {edu.institution}
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#666' }}>
                              {edu.degree} ({edu.field})
                            </Typography>
                          </Box>
                          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                            {edu.duration}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </Box>
              </TabPanel>

              {/* POSTS Tab */}
              <TabPanel value={tabValue} index={1}>
                <Box sx={{ px: 4, textAlign: 'center', py: 8 }}>
                  <Typography variant="h6" color="text.secondary">
                    No posts available yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Posts functionality coming soon!
                  </Typography>
                </Box>
              </TabPanel>

              {/* JOB POSTINGS Tab */}
              <TabPanel value={tabValue} index={2}>
                <Box sx={{ px: 4, textAlign: 'center', py: 8 }}>
                  <Typography variant="h6" color="text.secondary">
                    No job postings available yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Job postings functionality coming soon!
                  </Typography>
                </Box>
              </TabPanel>
            </Box>
          </>
        ) : (
          <Box sx={{ p: 8, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              User not found
            </Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}
