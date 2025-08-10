'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Container,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider,
  Fade,
  keyframes,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Close as CloseIcon,
  Download as DownloadIcon,
  School as SchoolIcon,
  Rocket as RocketIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { createCollege, bulkUploadUsers, type CollegeCreateRequest, type BulkUploadResponse } from '@/services/college';

interface College {
  id: string;
  name: string;
  onboardingComplete: boolean;
  studentsCount: number;
  uploadDate: Date;
}

const floatAnimation = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
`;

const pulseAnimation = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

const CollegeOnboardingPage: React.FC = () => {
  const [collegeName, setCollegeName] = useState('');
  const [collegeWebsite, setCollegeWebsite] = useState('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showCollegesList, setShowCollegesList] = useState(false);
  const [currentStep, setCurrentStep] = useState<'name' | 'upload'>('name');
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [createdCollegeId, setCreatedCollegeId] = useState<string | null>(null);
  const [uploadResults, setUploadResults] = useState<BulkUploadResponse | null>(null);
  const router = useRouter();

  // Check authentication
  useEffect(() => {
    const isAuthenticated = localStorage.getItem('alumAdminAuth');
    if (!isAuthenticated) {
      router.push('/alumadmin/login');
      return;
    }
  }, [router]);

  // Handle any potential auth errors gracefully
  useEffect(() => {
    const originalError = console.error;
    console.error = (...args) => {
      const message = args[0]?.toString() || '';
      if (message.includes('Failed to fetch') || 
          message.includes('Network error') ||
          message.includes('apiCall')) {
        return;
      }
      originalError.apply(console, args);
    };

    return () => {
      console.error = originalError;
    };
  }, []);

  const [colleges] = useState<College[]>([
    {
      id: '1',
      name: 'Indian Institute of Technology, Delhi',
      onboardingComplete: true,
      studentsCount: 1245,
      uploadDate: new Date('2024-01-15'),
    },
    {
      id: '2',
      name: 'Delhi University',
      onboardingComplete: true,
      studentsCount: 890,
      uploadDate: new Date('2024-02-20'),
    },
    {
      id: '3',
      name: 'Jawaharlal Nehru University',
      onboardingComplete: false,
      studentsCount: 0,
      uploadDate: new Date('2024-03-10'),
    },
  ]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const csvFile = files.find(file => file.name.endsWith('.csv'));
    
    if (csvFile) {
      setCsvFile(csvFile);
    } else {
      alert('Please upload a CSV file only.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.name.endsWith('.csv')) {
      setCsvFile(file);
    } else {
      alert('Please select a CSV file only.');
    }
  };

  const handleNextStep = async () => {
    if (!collegeName.trim()) {
      setApiError('Please enter a college name.');
      return;
    }
    if (!collegeWebsite.trim()) {
      setApiError('Please enter a college website.');
      return;
    }

    setApiLoading(true);
    setApiError(null);

    try {
      const request: CollegeCreateRequest = {
        name: collegeName.trim(),
        domain: collegeWebsite.trim(),
      };

      const response = await createCollege(request);

      if (response.statusCode === '10000') {
        // Success response - proceed to upload step
        if ('data' in response) {
          setCreatedCollegeId(response.data.college._id);
        }
        setCurrentStep('upload');
      } else {
        // Error response - stay on current step and show error
        setApiError(response.message || 'Failed to create college');
      }
    } catch (error) {
      console.error('Error creating college:', error);
      setApiError('An unexpected error occurred. Please try again.');
    } finally {
      setApiLoading(false);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep('name');
    setApiError(null);
    setCreatedCollegeId(null); // Reset college creation state
    setUploadResults(null); // Reset upload results
  };

  const handleSubmit = async () => {
    if (!csvFile) {
      setApiError('Please select a CSV file to upload.');
      return;
    }

    if (!createdCollegeId) {
      setApiError('College ID not found. Please go back and create the college again.');
      return;
    }

    setApiLoading(true);
    setApiError(null);
    setUploadResults(null);
    
    try {
      const response = await bulkUploadUsers(createdCollegeId, csvFile);

      if (response.statusCode === '10000') {
        // Success response - show results
        setUploadResults(response);
        
        console.log('College Name:', collegeName);
        console.log('College Website:', collegeWebsite);
        console.log('College ID:', createdCollegeId);
        console.log('CSV File:', csvFile.name);
        console.log('Upload Results:', response);
        
        // If there are no errors, show success message
        if ('data' in response && response.data.summary.failed === 0) {
          alert(`Successfully uploaded ${response.data.summary.successful} users!`);
          
          // Reset form
          setCollegeName('');
          setCollegeWebsite('');
          setCsvFile(null);
          setCurrentStep('name');
          setCreatedCollegeId(null);
          setUploadResults(null);
        }
      } else {
        // Error response
        setApiError(response.message || 'Failed to upload CSV');
      }
    } catch (error) {
      console.error('CSV upload error:', error);
      setApiError('Failed to upload CSV. Please try again.');
    } finally {
      setApiLoading(false);
    }
  };

  const downloadSampleCsv = () => {
    const csvContent = `Name,Email,Batch,Course,Stream,End Year
John Doe,john.doe@example.com,2020-2024,B.Tech,Computer Science,2024
Jane Smith,jane.smith@example.com,2019-2023,B.Tech,Electrical Engineering,2023
Mike Johnson,mike.johnson@example.com,2021-2025,B.Tech,Mechanical Engineering,2025`;
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = 'sample_college_data.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #4c064c 0%, #6a0d6a 50%, #4c064c 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Animated Background Elements */}
      <Box sx={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: 100,
        height: 100,
        borderRadius: '50%',
        background: 'linear-gradient(45deg, #8e2de2, #4a00e0)',
        opacity: 0.1,
        animation: `${floatAnimation} 6s ease-in-out infinite`,
      }} />
      <Box sx={{
        position: 'absolute',
        top: '20%',
        right: '15%',
        width: 150,
        height: 150,
        borderRadius: '50%',
        background: 'linear-gradient(45deg, #6a0d6a, #8e2de2)',
        opacity: 0.1,
        animation: `${floatAnimation} 8s ease-in-out infinite reverse`,
      }} />
      <Box sx={{
        position: 'absolute',
        bottom: '10%',
        left: '20%',
        width: 80,
        height: 80,
        borderRadius: '50%',
        background: 'linear-gradient(45deg, #4a00e0, #9c27b0)',
        opacity: 0.1,
        animation: `${floatAnimation} 7s ease-in-out infinite`,
      }} />
      
      <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1, py: 4 }}>
        {/* Header */}
        <Fade in timeout={1000}>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            mb: 6,
            pt: 2
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{
                width: 60,
                height: 60,
                borderRadius: '20px',
                background: 'linear-gradient(45deg, #8e2de2, #4a00e0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 40px rgba(76, 6, 76, 0.5)',
                animation: `${pulseAnimation} 4s ease-in-out infinite`,
              }}>
                <SchoolIcon sx={{ fontSize: 36, color: 'white' }} />
              </Box>
              <Box>
                <Typography variant="h3" sx={{ 
                  fontWeight: 900,
                  color: 'white',
                  textShadow: '0 4px 8px rgba(0,0,0,0.3)',
                  letterSpacing: '-0.02em',
                }}>
                  AlumSphere
                </Typography>
                <Typography variant="body1" sx={{ 
                  color: 'rgba(255,255,255,0.9)',
                  fontWeight: 600,
                }}>
                  🚀 College Onboarding Portal
                </Typography>
              </Box>
            </Box>
            
            <Button
              variant="contained"
              onClick={() => setShowCollegesList(true)}
              sx={{
                background: 'linear-gradient(45deg, #8e2de2, #4a00e0)',
                color: 'white',
                textTransform: 'none',
                fontWeight: 'bold',
                px: 4,
                py: 1.5,
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(76, 6, 76, 0.4)',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 12px 40px rgba(76, 6, 76, 0.6)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              📚 View Colleges
            </Button>
          </Box>
        </Fade>

        {/* Main Content */}
        <Box sx={{ 
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '70vh',
          px: 2
        }}>
          {/* Centered Form */}
          <Fade in timeout={1000}>
            <Paper sx={{
              p: 6,
              borderRadius: 4,
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.3)',
              position: 'relative',
              overflow: 'hidden',
              width: '100%',
              maxWidth: '800px',
              minWidth: '600px',
            }}>
              {/* Decorative Elements */}
              <Box sx={{
                position: 'absolute',
                top: -50,
                right: -50,
                width: 100,
                height: 100,
                borderRadius: '50%',
                background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                opacity: 0.1,
              }} />
              
              {/* Step Indicator */}
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: currentStep === 'name' ? 'linear-gradient(45deg, #8e2de2, #4a00e0)' : '#e0e0e0',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                  }}>
                    1
                  </Box>
                  <Box sx={{ width: 40, height: 2, backgroundColor: currentStep === 'upload' ? '#8e2de2' : '#e0e0e0' }} />
                  <Box sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: currentStep === 'upload' ? 'linear-gradient(45deg, #8e2de2, #4a00e0)' : '#e0e0e0',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                  }}>
                    2
                  </Box>
                </Box>
              </Box>

              {/* Step 1: College Name */}
              {currentStep === 'name' && (
                <Box>
                  <Typography variant="h4" sx={{ 
                    fontWeight: 900,
                    mb: 1,
                    color: '#2C3E50',
                    textAlign: 'center'
                  }}>
                    Step 1: College Information 🏫
                  </Typography>
                  <Typography variant="body1" sx={{ 
                    color: '#7F8C8D',
                    textAlign: 'center',
                    mb: 4,
                    fontWeight: 500
                  }}>
                    Let's start by adding your college details
                  </Typography>

                  {apiError && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                      {apiError}
                    </Alert>
                  )}

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" sx={{ 
                      mb: 2,
                      color: '#2C3E50',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      🏫 College Name
                    </Typography>
                    <TextField
                      fullWidth
                      value={collegeName}
                      onChange={(e) => {
                        setCollegeName(e.target.value);
                        if (apiError) setApiError(null);
                      }}
                      placeholder="Enter your college name"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          backgroundColor: 'white',
                          '& fieldset': {
                            borderColor: '#8e2de2',
                            borderWidth: 2,
                          },
                          '&:hover fieldset': {
                            borderColor: '#6a0d6a',
                          },
                          '&.Mui-focused fieldset': {
                            borderColor: '#4c064c',
                          },
                        },
                      }}
                    />
                  </Box>

                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" sx={{ 
                      mb: 2,
                      color: '#2C3E50',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      🌐 College Website
                    </Typography>
                    <TextField
                      fullWidth
                      value={collegeWebsite}
                      onChange={(e) => {
                        setCollegeWebsite(e.target.value);
                        if (apiError) setApiError(null);
                      }}
                      placeholder="https://www.yourcollege.edu"
                      type="url"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          backgroundColor: 'white',
                          '& fieldset': {
                            borderColor: '#8e2de2',
                            borderWidth: 2,
                          },
                          '&:hover fieldset': {
                            borderColor: '#6a0d6a',
                          },
                          '&.Mui-focused fieldset': {
                            borderColor: '#4c064c',
                          },
                        },
                      }}
                      onKeyPress={(e) => e.key === 'Enter' && handleNextStep()}
                    />
                  </Box>

                  <Button
                    variant="contained"
                    onClick={handleNextStep}
                    disabled={apiLoading}
                    fullWidth
                    sx={{
                      background: 'linear-gradient(45deg, #8e2de2, #4a00e0)',
                      color: 'white',
                      py: 2,
                      borderRadius: 3,
                      fontSize: '1.1rem',
                      fontWeight: 'bold',
                      textTransform: 'none',
                      boxShadow: '0 8px 32px rgba(76, 6, 76, 0.4)',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: '0 12px 40px rgba(76, 6, 76, 0.6)',
                      },
                      '&:disabled': {
                        background: '#BDC3C7',
                        color: '#7F8C8D',
                      },
                      transition: 'all 0.3s ease',
                    }}
                    startIcon={apiLoading ? <CircularProgress size={20} color="inherit" /> : undefined}
                  >
                    {apiLoading ? 'Creating College...' : 'Next: Upload Data 🚀'}
                  </Button>
                </Box>
              )}

              {/* Step 2: CSV Upload */}
              {currentStep === 'upload' && (
                <Box>
                  <Typography variant="h4" sx={{ 
                    fontWeight: 900,
                    mb: 1,
                    color: '#2C3E50',
                    textAlign: 'center'
                  }}>
                    Step 2: Upload Student Data 📄
                  </Typography>
                  <Typography variant="body1" sx={{ 
                    color: '#7F8C8D',
                    textAlign: 'center',
                    mb: 2,
                    fontWeight: 500
                  }}>
                    College <strong>{collegeName}</strong> created successfully! ✅
                    <br />
                    Website: <strong>{collegeWebsite}</strong>
                    {createdCollegeId && (
                      <>
                        <br />
                        College ID: <strong>{createdCollegeId}</strong>
                      </>
                    )}
                    <br />
                    Now upload CSV file to complete onboarding
                  </Typography>

                  {apiError && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                      {apiError}
                    </Alert>
                  )}

                  {uploadResults && uploadResults.statusCode === '10000' && 'data' in uploadResults && (
                    <Box sx={{ mb: 3 }}>
                      <Alert 
                        severity={uploadResults.data.summary.failed > 0 ? "warning" : "success"} 
                        sx={{ mb: 2 }}
                      >
                        <Typography variant="h6" sx={{ mb: 1 }}>
                          Upload Summary
                        </Typography>
                        <Typography variant="body2">
                          📊 Total: {uploadResults.data.summary.total} | 
                          ✅ Successful: {uploadResults.data.summary.successful} | 
                          ❌ Failed: {uploadResults.data.summary.failed}
                        </Typography>
                      </Alert>

                      {uploadResults.data.errors.length > 0 && (
                        <Paper sx={{ p: 2, maxHeight: 200, overflowY: 'auto' }}>
                          <Typography variant="h6" sx={{ mb: 1, color: '#d32f2f' }}>
                            ❌ Upload Errors:
                          </Typography>
                          {uploadResults.data.errors.map((error: any, index: number) => (
                            <Typography key={index} variant="body2" sx={{ mb: 0.5, color: '#666' }}>
                              Row {error.row}: {error.email} - {error.error}
                            </Typography>
                          ))}
                        </Paper>
                      )}

                      {uploadResults.data.summary.failed > 0 && (
                        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                          <Button
                            variant="outlined"
                            onClick={() => {
                              setUploadResults(null);
                              setApiError(null);
                              setCsvFile(null); // Clear the CSV file to allow new selection
                            }}
                            sx={{ 
                              borderColor: '#f57c00',
                              color: '#f57c00',
                              '&:hover': { borderColor: '#ef6c00', backgroundColor: 'rgba(245, 124, 0, 0.04)' }
                            }}
                          >
                            Try Again
                          </Button>
                          <Button
                            variant="contained"
                            onClick={() => {
                              // Complete with partial success
                              alert(`Onboarding completed with ${uploadResults.data.summary.successful} successful uploads and ${uploadResults.data.summary.failed} errors.`);
                              setCollegeName('');
                              setCollegeWebsite('');
                              setCsvFile(null);
                              setCurrentStep('name');
                              setCreatedCollegeId(null);
                              setUploadResults(null);
                            }}
                            sx={{
                              background: 'linear-gradient(45deg, #f57c00, #ff9800)',
                              '&:hover': { background: 'linear-gradient(45deg, #ef6c00, #f57c00)' }
                            }}
                          >
                            Complete Anyway
                          </Button>
                        </Box>
                      )}
                    </Box>
                  )}

                  <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" sx={{ 
                      mb: 2,
                      color: '#2C3E50',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      📄 Student Data (CSV)
                    </Typography>
                    
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                      id="csv-upload-input"
                    />
                    
                    <Paper
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => document.getElementById('csv-upload-input')?.click()}
                      sx={{
                        minHeight: 160,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: `3px dashed ${isDragging ? '#8e2de2' : '#9c27b0'}`,
                        borderRadius: 3,
                        backgroundColor: isDragging ? '#f3e5f5' : '#fafafa',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          borderColor: '#8e2de2',
                          backgroundColor: '#f3e5f5',
                          transform: 'scale(1.02)',
                        },
                      }}
                    >
                      {csvFile ? (
                        <Box sx={{ textAlign: 'center' }}>
                          <CloudUploadIcon sx={{ fontSize: 48, color: '#8e2de2', mb: 1 }} />
                          <Typography variant="h6" sx={{ color: '#8e2de2', fontWeight: 'bold' }}>
                            ✅ File Selected!
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#7F8C8D', mt: 1, mb: 2 }}>
                            {csvFile.name}
                          </Typography>
                          <Button
                            variant="text"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCsvFile(null);
                            }}
                            sx={{ color: '#e91e63', fontWeight: 'bold' }}
                          >
                            🗑️ Remove
                          </Button>
                        </Box>
                      ) : (
                        <Box sx={{ textAlign: 'center' }}>
                          <CloudUploadIcon sx={{ fontSize: 48, color: '#9c27b0', mb: 1 }} />
                          <Typography variant="h6" sx={{ 
                            color: '#4c064c',
                            fontWeight: 'bold',
                            mb: 1
                          }}>
                            📤 Drag & Drop Your CSV
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#7F8C8D', mb: 2 }}>
                            Or click to browse files
                          </Typography>
                          <Button
                            variant="text"
                            startIcon={<DownloadIcon />}
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadSampleCsv();
                            }}
                            sx={{
                              color: '#8e2de2',
                              textTransform: 'none',
                              fontWeight: 'bold',
                            }}
                          >
                            📥 Download Sample CSV
                          </Button>
                        </Box>
                      )}
                    </Paper>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                      variant="outlined"
                      onClick={handlePrevStep}
                      sx={{
                        flex: 1,
                        borderColor: '#8e2de2',
                        color: '#8e2de2',
                        py: 2,
                        borderRadius: 3,
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        textTransform: 'none',
                        '&:hover': {
                          borderColor: '#6a0d6a',
                          backgroundColor: 'rgba(142, 45, 226, 0.04)',
                        },
                      }}
                    >
                      ← Back
                    </Button>
                    <Button
                      variant="contained"
                      onClick={handleSubmit}
                      disabled={apiLoading || !csvFile}
                      sx={{
                        flex: 2,
                        background: 'linear-gradient(45deg, #8e2de2, #4a00e0)',
                        color: 'white',
                        py: 2,
                        borderRadius: 3,
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        textTransform: 'none',
                        boxShadow: '0 8px 32px rgba(76, 6, 76, 0.4)',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 12px 40px rgba(76, 6, 76, 0.6)',
                        },
                        '&:disabled': {
                          background: '#BDC3C7',
                          color: '#7F8C8D',
                        },
                        transition: 'all 0.3s ease',
                      }}
                      startIcon={apiLoading ? <CircularProgress size={20} color="inherit" /> : undefined}
                    >
                      {apiLoading ? '🚀 Uploading Data...' : !csvFile ? '📄 Select CSV First' : '🎯 Complete Onboarding!'}
                    </Button>
                  </Box>
                </Box>
              )}
            </Paper>
          </Fade>
        </Box>
      </Container>

      {/* Colleges List Modal */}
      <Dialog
        open={showCollegesList}
        onClose={() => setShowCollegesList(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(45deg, #4c064c, #8e2de2)',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          🏫 Colleges Directory
          <IconButton
            onClick={() => setShowCollegesList(false)}
            sx={{ color: 'white' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ p: 0 }}>
          <List>
            {colleges.map((college, index) => (
              <React.Fragment key={college.id}>
                <ListItem sx={{ py: 3, px: 3 }}>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2C3E50' }}>
                          {college.name}
                        </Typography>
                        <Chip
                          label={college.onboardingComplete ? '✅ Complete' : '⏳ Pending'}
                          color={college.onboardingComplete ? 'success' : 'warning'}
                          size="small"
                          sx={{ fontWeight: 'bold' }}
                        />
                      </Box>
                    }
                    secondary={
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="body2" sx={{ color: '#7F8C8D', mb: 0.5 }}>
                          👥 Students: <strong>{college.studentsCount}</strong>
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#7F8C8D' }}>
                          📅 Upload Date: <strong>{college.uploadDate.toLocaleDateString()}</strong>
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
                {index < colleges.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default CollegeOnboardingPage; 