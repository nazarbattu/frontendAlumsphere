'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Radio,
  RadioGroup,
  Checkbox,
  FormHelperText,
  Divider,
  Fade,
  Zoom,
  Slide,
  Autocomplete,
  ListItemText,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Email, Person, School, Work, Phone, LocationOn, AutoAwesome, RocketLaunch, Celebration, Search, Lock, Business, AccountTree } from '@mui/icons-material';
import { LocationSearch, ClearbitCompanySearch, useLoading } from '@/components/UI';

import {
  sendLoginOtp,
  verifyLoginOtp,
  submitOnboarding,
  storeAuthToken,
  type OnboardingData as BackendOnboardingData,
} from '@/services/auth';

// Temporary types for the form
interface OnboardingData {
  firstName: string;
  middleName: string;
  lastName: string;
  countryCode?: string;  // Made optional
  mobileNumber?: string; // Made optional
  courseDegree: string;
  stream: string;
  endYear: string;
  isCurrentlyWorking: string;
  industry: string;
  department: string;
  companyName: string;
  position: string;
  startDate: string;
  currentCity: string;
  agreeToTerms: boolean;
}

const getCitySuggestions = async (query: string) => {
  // Mock implementation
  return ['New York', 'Los Angeles', 'Chicago'];
};

export default function LoginForm() {
  const { showLoading, hideLoading } = useLoading();
  const [activeStep, setActiveStep] = useState(0);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userData, setUserData] = useState<any>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [authTokens, setAuthTokens] = useState<{ accessToken: string; refreshToken: string } | null>(null);

  // Dynamic steps based on onboarding requirement
  const steps = needsOnboarding 
    ? ['Enter Email', 'Verify OTP', 'Complete Onboarding']
    : ['Enter Email', 'Verify OTP'];

  // Mobile OTP verification states
  const [mobileOtpDialogOpen, setMobileOtpDialogOpen] = useState(false);
  const [mobileOtp, setMobileOtp] = useState('');
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);

  // Degree and stream states
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [isSearchingCities, setIsSearchingCities] = useState(false);
  const [parsedLocation, setParsedLocation] = useState<{city: string, state: string, country: string}>({
    city: '',
    state: '',
    country: ''
  });

  // Enhanced onboarding form data
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    firstName: '',
    middleName: '',
    lastName: '',
    countryCode: '+91', // Default value but optional
    mobileNumber: '',   // Optional field
    courseDegree: '',
    stream: '',
    endYear: '',
    isCurrentlyWorking: 'No',
    industry: '',
    department: '',
    companyName: '',
    position: '',
    startDate: '',
    currentCity: '',
    agreeToTerms: false,
  });

  // Phone number validation
  const [phoneError, setPhoneError] = useState('');

  // Phone number validation function
  const validatePhoneNumber = (phone: string) => {
    if (phone.length > 10) {
      setPhoneError('Phone number cannot be more than 10 digits');
      return false;
    }
    if (phone.length < 10) {
      setPhoneError('Phone number must be 10 digits');
      return false;
    }
    if (!/^\d+$/.test(phone)) {
      setPhoneError('Phone number must contain only digits');
      return false;
    }
    setPhoneError('');
    return true;
  };

  // Handle phone number change with validation
  const handlePhoneNumberChange = (phone: string) => {
    setOnboardingData({ ...onboardingData, mobileNumber: phone });
    // Only validate if phone number is provided
    if (phone && phone.length > 0) {
      validatePhoneNumber(phone);
    } else {
      setPhoneError(''); // Clear error if field is empty
    }
  };

  // Send mobile OTP
  const handleSendMobileOTP = async () => {
    if (!onboardingData.mobileNumber || !validatePhoneNumber(onboardingData.mobileNumber)) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      // Simulate sending mobile OTP
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMobileOtpSent(true);
      setMobileOtpDialogOpen(true);
      setSuccess('Mobile verification OTP sent! Check your phone.');
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Failed to send mobile OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Verify mobile OTP
  const handleVerifyMobileOTP = async () => {
    if (!mobileOtp || mobileOtp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      // Simulate mobile OTP verification
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For demo purposes, any 6-digit OTP is valid
      if (mobileOtp.length === 6) {
        setMobileVerified(true);
        setMobileOtpDialogOpen(false);
        setSuccess('Mobile number verified successfully! ✓');
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Invalid OTP. Please try again.');
      }
    } catch (error) {
      setError('Failed to verify mobile OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Search cities with debouncing
  useEffect(() => {
    const searchCities = async () => {
      if (citySearchQuery.length >= 2) {
        setIsSearchingCities(true);
        try {
          const suggestions = await getCitySuggestions(citySearchQuery);
          setCitySuggestions(suggestions);
        } catch (error) {
          console.error('Error searching cities:', error);
          setCitySuggestions([]);
        } finally {
          setIsSearchingCities(false);
        }
      } else {
        setCitySuggestions([]);
      }
    };

    const timeoutId = setTimeout(searchCities, 300);
    return () => clearTimeout(timeoutId);
  }, [citySearchQuery]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Send OTP to email
      const response = await sendLoginOtp(email);
      
      if (response.success) {
        setSuccess('OTP sent successfully! Check your email for the verification code.');
        setActiveStep(1);
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Failed to send OTP');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to send OTP. Please try again.');
    }
    
    setLoading(false);
  };

  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Verify OTP
      const response = await verifyLoginOtp(email, parseInt(otp));
      
      if (response.success && response.user) {
        const { user, accessToken } = response;
        
        // Store token temporarily in component state for later use
        setAuthTokens({ accessToken, refreshToken: '' });
        
        // Check onboarding status AFTER OTP verification
        if (user.onboardingCompleted === false) {
          // User needs onboarding (onboarding not completed) - update stepper and proceed to onboarding
          setUserData(user);
          setNeedsOnboarding(true); // This will update the stepper to show 3 steps
          
          // Pre-fill form with user data from API response
          setOnboardingData(prev => {
            const updatedData = {
              ...prev,
              // Personal Information - directly from user object
              firstName: user.firstName || '',
              middleName: user.middleName || '',
              lastName: user.lastName || '',
              countryCode: user.phoneCountryCode || '+91',
              mobileNumber: user.phoneDigits || '',
              
              // Academic Information - from user object
              courseDegree: user.course || '',
              stream: user.fieldOfStudy || '',
              endYear: user.endYear?.toString() || '',
            };
            
            return updatedData;
          });
          
          setActiveStep(2);
        } else {
          // User already completed onboarding (onboarding is true) - store token and redirect to blogs
          storeAuthToken(accessToken);
          
          // Also store token in HTTP-only cookie
          try {
            await fetch('/api/auth/store-token', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token: accessToken }),
            });
            
            setSuccess('Login successful! Welcome back! Redirecting to blogs...');
            // Show loading screen and redirect to blogs page
            showLoading('Redirecting...');
            
            // Add a small delay to ensure token is stored before redirect
            setTimeout(() => {
              window.location.href = '/blogs';
            }, 100);
          } catch (error) {
            console.error('Failed to store token in cookie:', error);
            setError('Failed to store authentication token. Please try again.');
          }
        }
      } else {
        setError(response.message || 'Invalid OTP. Please try again.');
      }
    } catch (error: any) {
      setError(error.message || 'Invalid OTP. Please try again.');
    }
    
    setLoading(false);
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Mobile verification check (optional - only if mobile number is provided)
    if (onboardingData.mobileNumber && onboardingData.mobileNumber.length === 10 && !mobileVerified) {
      setError('Please verify your mobile number before submitting');
      setLoading(false);
      return;
    }

    if (!onboardingData.agreeToTerms) {
      setError('Please agree to the Terms of Use & Privacy Policy');
      setLoading(false);
      return;
    }

    // Validate that at least one section is provided
    const hasProfessionalInfo = onboardingData.isCurrentlyWorking === 'Yes' && 
      onboardingData.companyName && onboardingData.position && onboardingData.startDate;
    const hasMobileNumber = onboardingData.mobileNumber && onboardingData.mobileNumber.length === 10;
    
    // Phone number is now optional, so only check professional info if user is working
    if (onboardingData.isCurrentlyWorking === 'Yes' && !hasProfessionalInfo) {
      setError('Please provide professional information if you are currently working');
      setLoading(false);
      return;
    }

    // Validate professional information if user is working
    if (onboardingData.isCurrentlyWorking === 'Yes') {
      if (!onboardingData.companyName || !onboardingData.position || !onboardingData.startDate) {
        setError('Please provide company name, position, and start date');
        setLoading(false);
        return;
      }
      
      // Validate location information
      const hasLocation = parsedLocation.city || onboardingData.currentCity;
      if (!hasLocation) {
        setError('Please provide your current city/location');
        setLoading(false);
        return;
      }
    }

    // Clear any previous messages
    setError('');
    setSuccess('');

    try {
      // Validate that we have auth tokens
      if (!authTokens?.accessToken) {
        setError('Authentication token not found. Please try logging in again.');
        setLoading(false);
        return;
      }

      // Format data for backend
      const backendData: BackendOnboardingData = {
        // Personal Information (Required)
        firstName: onboardingData.firstName,
        middleName: onboardingData.middleName,
        lastName: onboardingData.lastName,
        
        // Professional Information (Only if user is working)
        ...(onboardingData.isCurrentlyWorking === 'Yes' && {
          professional: {
            company: onboardingData.companyName,
            position: onboardingData.position,
            startDate: new Date(onboardingData.startDate),
            // industry: onboardingData.industry, // Commented out for now
            // department: onboardingData.department, // Commented out for now
            location: {
              city: parsedLocation.city || onboardingData.currentCity.split(',')[0]?.trim() || '',
              state: parsedLocation.state || '',
              country: parsedLocation.country || onboardingData.currentCity.split(',')[1]?.trim() || '',
            },
          }
        }),
        
        // Mobile Number (Optional) - Structured correctly for backend
        ...(onboardingData.mobileNumber && onboardingData.mobileNumber.length > 0 && {
          mobileNumber: {
            countryCode: onboardingData.countryCode || '+91',
            digit: parseInt(onboardingData.mobileNumber),
          }
        }),
        
        // Location (Optional - separate from professional location) - Structured correctly for backend
        ...(onboardingData.currentCity && {
          location: {
            city: parsedLocation.city || onboardingData.currentCity.split(',')[0]?.trim() || '',
            state: parsedLocation.state || '',
            country: parsedLocation.country || onboardingData.currentCity.split(',')[1]?.trim() || '',
          }
        }),
      };

      // Submit onboarding data to backend with auth token
      const backendResponse = await submitOnboarding(backendData, authTokens?.accessToken || '');
      
      if (backendResponse.success) {
        // Store auth token only when onboarding is successful
        if (authTokens) {
          storeAuthToken(authTokens.accessToken);
          
          // Also store token in HTTP-only cookie
          try {
            await fetch('/api/auth/store-token', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token: authTokens.accessToken }),
            });
          } catch (error) {
            console.error('Failed to store token in cookie:', error);
          }
        }
      
        setSuccess('Account created successfully! Welcome to AlumSphere! Redirecting to blogs...');
        
        // Show loading screen and redirect to blogs page
        showLoading('Creating account...');
        window.location.href = '/blogs';
      } else {
        setError(backendResponse.message || 'Failed to create account. Please try again.');
      }
    } catch (error: any) {
      setError(error.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Fade in timeout={800}>
            <Box component="form" onSubmit={handleEmailSubmit} sx={{ mt: 3 }}>
              <Box sx={{ 
                position: 'relative',
                mb: 3,
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: -10,
                  left: -10,
                  right: -10,
                  bottom: -10,
                  background: 'var(--primary)',
                  borderRadius: 3,
                  zIndex: -1,
                  opacity: 0.1,
                }
              }}>
                <TextField
                  fullWidth
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  inputProps={{ maxLength: 100 }}
                  required
                  sx={{ 
                    mb: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: 'var(--primary)',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'var(--primary)',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      '&.Mui-focused': {
                        color: 'var(--primary)',
                      },
                    },
                  }}
                  InputProps={{
                    startAdornment: <Email sx={{ mr: 1, color: 'var(--primary)' }} />,
                  }}
                />
              </Box>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{ 
                  mt: 2, 
                  mb: 2,
                  py: 1.5,
                  borderRadius: 2,
                  background: 'var(--primary)',
                  '&:hover': {
                    background: 'var(--accent)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(51, 5, 54, 0.3)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <RocketLaunch sx={{ fontSize: 20 }} />
                    Send OTP
                  </Box>
                )}
              </Button>
            </Box>
          </Fade>
        );

      case 1:
        return (
          <Fade in timeout={800}>
            <Box component="form" onSubmit={handleOTPSubmit} sx={{ mt: 3 }}>
              <Box sx={{ 
                position: 'relative',
                mb: 3,
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: -10,
                  left: -10,
                  right: -10,
                  bottom: -10,
                  background: 'var(--primary)',
                  borderRadius: 3,
                  zIndex: -1,
                  opacity: 0.1,
                }
              }}>
                <TextField
                  fullWidth
                  label="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="------"
                  inputProps={{ 
                    maxLength: 6,
                    style: { 
                      textAlign: 'center',
                      letterSpacing: '0.5em',
                      fontSize: '1.2rem',
                      fontWeight: 'bold'
                    }
                  }}
                  required
                  sx={{ 
                    mb: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': {
                        borderColor: 'var(--primary)',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'var(--primary)',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      '&.Mui-focused': {
                        color: 'var(--primary)',
                      },
                    },
                  }}
                  InputProps={{
                    startAdornment: <Lock sx={{ mr: 1, color: 'var(--primary)' }} />,
                  }}
                />
              </Box>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{ 
                  mt: 2, 
                  mb: 2,
                  py: 1.5,
                  borderRadius: 2,
                  background: 'var(--primary)',
                  '&:hover': {
                    background: 'var(--accent)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(51, 5, 54, 0.3)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Lock sx={{ fontSize: 20 }} />
                    Verify OTP
                  </Box>
                )}
              </Button>
              <Button
                fullWidth
                variant="text"
                onClick={() => {
                  setActiveStep(0);
                  setOtp('');
                  setError('');
                  setSuccess('');
                }}
                sx={{ 
                  mt: 1,
                  color: 'var(--primary)',
                  '&:hover': {
                    backgroundColor: 'rgba(51, 5, 54, 0.1)',
                  }
                }}
              >
                ← Back to Email
              </Button>
            </Box>
          </Fade>
        );

      case 2:
        return (
          <Slide direction="up" in timeout={800}>
            <Box component="form" onSubmit={handleOnboardingSubmit} sx={{ mt: 3 }}>
              <Box sx={{ 
                textAlign: 'center', 
                mb: 4,
                p: 3,
                borderRadius: 3,
                background: 'var(--background)',
                border: '1px solid var(--border)',
              }}>
                <Celebration sx={{ fontSize: 40, color: 'var(--primary)', mb: 2 }} />
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                  Create Your Account
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Please fill in your Personal Details & Create Account. Your login ID will be {email}
                </Typography>
              </Box>

              {/* Personal Information Section */}
              <Box sx={{ 
                mb: 4,
                p: 3,
                borderRadius: 3,
                background: 'var(--background)',
                border: '1px solid var(--border)',
              }}>
                <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Person sx={{ fontSize: 24 }} />
                  Personal Information
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <TextField
                    fullWidth
                    label="First Name"
                    value={userData?.firstName || onboardingData.firstName || ''}
                    disabled={true}
                    sx={{}}
                    InputProps={{
                      startAdornment: <Person sx={{ mr: 1, color: 'var(--disabled)' }} />,
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Middle Name"
                    value={userData?.middleName || onboardingData.middleName || ''}
                    disabled={true}
                    sx={{}}
                  />
                  <TextField
                    fullWidth
                    label="Last Name"
                    value={userData?.lastName || onboardingData.lastName || ''}
                    disabled={true}
                    sx={{}}
                  />
                </Box>

                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <FormControl sx={{ width: '30%' }}>
                    <InputLabel>Country Code (Optional)</InputLabel>
                    <Select
                      value={onboardingData.countryCode || '+91'}
                      label="Country Code (Optional)"
                      onChange={(e) => setOnboardingData({ ...onboardingData, countryCode: e.target.value })}
                      MenuProps={{
                        PaperProps: {
                          sx: {
                            maxHeight: 300,
                          }
                        },
                        anchorOrigin: {
                          vertical: 'bottom',
                          horizontal: 'left',
                        },
                        transformOrigin: {
                          vertical: 'top',
                          horizontal: 'left',
                        },
                        disableScrollLock: true,
                      }}
                      sx={{}}
                    >
                      <MenuItem value="+91">+91 (India)</MenuItem>
                      <MenuItem value="+1">+1 (USA)</MenuItem>
                      <MenuItem value="+44">+44 (UK)</MenuItem>
                      <MenuItem value="+61">+61 (Australia)</MenuItem>
                    </Select>
                  </FormControl>
                  <Box sx={{ flex: 1 }}>
                    <TextField
                      fullWidth
                      label="Mobile Number (Optional)"
                      value={onboardingData.mobileNumber || ''}
                      onChange={(e) => handlePhoneNumberChange(e.target.value)}
                      error={!!phoneError}
                      helperText={phoneError || "Leave empty if you don't want to provide phone number"}
                      inputProps={{ maxLength: 10 }}
                      sx={{}}
                      InputProps={{
                        startAdornment: <Phone sx={{ mr: 1, color: 'var(--primary)' }} />,
                      }}
                    />
                    {!phoneError && onboardingData.mobileNumber && onboardingData.mobileNumber.length === 10 && !mobileVerified && (
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={handleSendMobileOTP}
                        disabled={loading}
                        sx={{ 
                          mt: 1, 
                          borderColor: 'var(--primary)', 
                          color: 'var(--primary)',
                          '&:hover': { 
                            borderColor: 'var(--hover)',
                            backgroundColor: 'rgba(51, 5, 54, 0.1)',
                          }
                        }}
                      >
                        {loading ? <CircularProgress size={16} /> : 'Verify Mobile Number'}
                      </Button>
                    )}
                    {mobileVerified && (
                      <Chip 
                        label="✓ Mobile Verified" 
                        size="small" 
                        sx={{ 
                          mt: 1,
                          backgroundColor: 'var(--success)',
                          color: 'white',
                          fontWeight: 'bold',
                        }} 
                      />
                    )}
                  </Box>
                </Box>
              </Box>

              {/* Academic Information Section */}
              <Box sx={{ 
                mb: 4,
                p: 3,
                borderRadius: 3,
                background: 'var(--background)',
                border: '1px solid var(--border)',
              }}>
                <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <School sx={{ fontSize: 24 }} />
                  Academic Information
                </Typography>
                
                <Typography variant="body2" sx={{ mb: 3, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  Your academic information has been pre-filled from your admission records and cannot be modified.
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <TextField
                    fullWidth
                    label="Course / Degree"
                    value={onboardingData.courseDegree}
                    disabled
                    sx={{}}
                    InputProps={{
                      startAdornment: <School sx={{ mr: 1, color: 'var(--disabled)' }} />,
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Stream"
                    value={onboardingData.stream}
                    disabled
                    sx={{}}
                    InputProps={{
                      startAdornment: <School sx={{ mr: 1, color: 'var(--disabled)' }} />,
                    }}
                  />
                </Box>

                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <TextField
                    fullWidth
                    label="End Year"
                    type="number"
                    value={onboardingData.endYear}
                    disabled
                    required
                    sx={{}}
                    InputProps={{
                      startAdornment: <School sx={{ mr: 1, color: 'var(--disabled)' }} />,
                    }}
                  />
                </Box>
              </Box>

              {/* Professional Information Section */}
              <Box sx={{ 
                mb: 4,
                p: 3,
                borderRadius: 3,
                background: 'var(--background)',
                border: '1px solid var(--border)',
              }}>
                <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Work sx={{ fontSize: 24 }} />
                  Professional Information
                </Typography>
                
                <FormControl component="fieldset" sx={{ mb: 2 }}>
                  <Typography variant="body2" gutterBottom>
                    Are you currently working?*
                  </Typography>
                  <RadioGroup
                    row
                    value={onboardingData.isCurrentlyWorking}
                    onChange={(e) => setOnboardingData({ ...onboardingData, isCurrentlyWorking: e.target.value })}
                  >
                    <FormControlLabel 
                      value="Yes" 
                      control={<Radio />} 
                      label="Yes" 
                    />
                    <FormControlLabel 
                      value="No" 
                      control={<Radio />} 
                      label="No" 
                    />
                  </RadioGroup>
                </FormControl>

                {onboardingData.isCurrentlyWorking === 'Yes' && (
                  <>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      <TextField
                        sx={{ flex: 1 }}
                        label="Industry"
                        placeholder="e.g., Technology, Healthcare, Finance"
                        value={onboardingData.industry}
                        onChange={(e) => setOnboardingData({ ...onboardingData, industry: e.target.value })}
                        InputProps={{
                          startAdornment: <Business sx={{ mr: 1, color: 'var(--primary)' }} />,
                        }}
                      />
                      <TextField
                        sx={{ flex: 1 }}
                        label="Department"
                        placeholder="e.g., Engineering, Marketing, Sales"
                        value={onboardingData.department}
                        onChange={(e) => setOnboardingData({ ...onboardingData, department: e.target.value })}
                        InputProps={{
                          startAdornment: <AccountTree sx={{ mr: 1, color: 'var(--primary)' }} />,
                        }}
                      />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      <Box sx={{ flex: 1 }}>
                        <ClearbitCompanySearch
                          value={onboardingData.companyName}
                          onChange={(value) => setOnboardingData({ ...onboardingData, companyName: value })}
                                                  onCompanySelect={(company) => {
                          // Handle additional company data if needed in the future
                        }}
                          placeholder="Enter company name..."
                          label="Company Name"
                          required={true}
                        />
                      </Box>
                      <TextField
                        sx={{ flex: 1 }}
                        label="Position"
                        placeholder="e.g., Software Engineer, Manager"
                        value={onboardingData.position}
                        onChange={(e) => setOnboardingData({ ...onboardingData, position: e.target.value })}
                        required={true}
                        InputProps={{
                          startAdornment: <Work sx={{ mr: 1, color: 'var(--primary)' }} />,
                        }}
                      />
                    </Box>
                    <Box sx={{ mb: 3 }}>
                      <TextField
                        fullWidth
                        label="Start Date"
                        type="date"
                        value={onboardingData.startDate}
                        onChange={(e) => setOnboardingData({ ...onboardingData, startDate: e.target.value })}
                        required={true}
                        InputLabelProps={{
                          shrink: true,
                        }}
                        InputProps={{
                          startAdornment: <Work sx={{ mr: 1, color: 'var(--primary)' }} />,
                        }}
                      />
                    </Box>
                  </>
                )}

                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <Box sx={{ width: '100%' }}>
                    <LocationSearch
                      value={onboardingData.currentCity}
                      onChange={(value) => setOnboardingData({ ...onboardingData, currentCity: value })}
                      onParsedLocationSelect={(parsedLocation) => {
                        setParsedLocation({
                          city: parsedLocation.city,
                          state: parsedLocation.state,
                          country: parsedLocation.country
                        });
                      }}
                      placeholder="Enter your current city..."
                      label="Current City"
                      required={true}
                    />
                  </Box>
                </Box>
              </Box>

              {/* Terms and Conditions */}
              <Box sx={{ 
                mb: 4,
                p: 3,
                borderRadius: 3,
                background: 'var(--background)',
                border: '1px solid var(--border)',
              }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={onboardingData.agreeToTerms}
                      onChange={(e) => setOnboardingData({ ...onboardingData, agreeToTerms: e.target.checked })}
                      sx={{ color: 'var(--primary)', '&.Mui-checked': { color: 'var(--primary)' } }}
                    />
                  }
                  label="I agree to the Terms of Use & Privacy Policy"
                />
                <Box sx={{ mt: 1 }}>
                  <Typography 
                    variant="body2" 
                    component="span" 
                    color="primary" 
                    sx={{ 
                      cursor: 'pointer', 
                      mr: 2, 
                      '&:hover': { textDecoration: 'underline' } 
                    }}
                    onClick={() => window.open('/terms', '_blank')}
                  >
                    View Terms of Use
                  </Typography>
                  <Typography 
                    variant="body2" 
                    component="span" 
                    color="primary" 
                    sx={{ 
                      cursor: 'pointer', 
                      '&:hover': { textDecoration: 'underline' } 
                    }}
                    onClick={() => window.open('/privacy', '_blank')}
                  >
                    View Privacy Policy
                  </Typography>
                </Box>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{ 
                  mt: 2, 
                  mb: 2,
                  py: 2,
                  borderRadius: 2,
                  background: 'var(--primary)',
                  '&:hover': {
                    background: 'var(--accent)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(51, 5, 54, 0.3)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Celebration sx={{ fontSize: 20 }} />
                    Create Account
                  </Box>
                )}
              </Button>
            </Box>
          </Slide>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'var(--primary)',
      position: 'relative',
      overflow: activeStep === 2 ? 'auto' : 'hidden',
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
      <Container component="main" maxWidth="md" sx={{ 
        position: 'relative', 
        zIndex: 1,
        minHeight: '100vh',
        display: 'flex',
        alignItems: activeStep === 2 ? 'flex-start' : 'center',
        justifyContent: 'center',
        py: activeStep === 2 ? 4 : 0
      }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%'
          }}
        >
          <Zoom in timeout={1000}>
            <Card sx={{ 
              width: '100%', 
              maxWidth: activeStep === 2 ? 900 : 600,
              borderRadius: 4,
              boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              maxHeight: activeStep === 2 ? 'none' : '90vh',
              overflow: activeStep === 2 ? 'visible' : 'hidden'
            }}>
              <CardContent sx={{ 
                p: 6,
                maxHeight: activeStep === 2 ? 'none' : 'inherit',
                overflow: activeStep === 2 ? 'visible' : 'auto'
              }}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <Box sx={{ 
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    mb: 2,
                    boxShadow: '0 8px 25px rgba(51, 5, 54, 0.3)',
                  }}>
                    <School sx={{ fontSize: 40, color: 'white' }} />
                  </Box>
                  <Typography component="h1" variant="h3" align="center" gutterBottom sx={{ 
                    fontWeight: 'bold',
                    color: 'var(--primary)',
                  }}>
                    Welcome to AlumSphere
                  </Typography>
                  
                  <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4, fontSize: '1.1rem' }}>
                    {activeStep === 0 && 'Enter your email to begin your journey'}
                    {activeStep === 1 && 'Enter the OTP sent to your email'}
                    {activeStep === 2 && 'Complete your profile to create your account'}
                  </Typography>
                </Box>

                {/* Show stepper only when on OTP verification step or onboarding */}
                {activeStep > 0 && (
                  <Stepper 
                    activeStep={activeStep} 
                    sx={{ 
                      mb: 4,
                      maxWidth: '100%',
                      overflowX: 'auto'
                    }}
                  >
                    {steps.map((label, index) => (
                      <Step key={label} completed={index < activeStep}>
                      <StepLabel sx={{
                        '& .MuiStepLabel-label': {
                          fontWeight: 'bold',
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                        },
                        '& .MuiStepLabel-iconContainer': {
                          '& .MuiStepIcon-root': {
                            color: 'var(--primary)',
                            '&.Mui-active': {
                              color: 'var(--primary)',
                            },
                            '&.Mui-completed': {
                              color: 'var(--primary)',
                            },
                          },
                        },
                      }}>
                        {label}
                      </StepLabel>
                    </Step>
                  ))}
                </Stepper>
                )}

                {error && (
                  <Fade in timeout={500}>
                    <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                      {error}
                    </Alert>
                  </Fade>
                )}

                {success && (
                  <Fade in timeout={500}>
                    <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
                      {success}
                    </Alert>
                  </Fade>
                )}

                {renderStepContent(activeStep)}
              </CardContent>
            </Card>
          </Zoom>

          {/* Mobile OTP Verification Dialog */}
          <Dialog 
            open={mobileOtpDialogOpen} 
            onClose={() => setMobileOtpDialogOpen(false)}
            maxWidth="sm"
            fullWidth
          >
            <DialogTitle sx={{ 
              backgroundColor: 'var(--primary)', 
              color: 'white',
              fontWeight: 'bold'
            }}>
              Verify Mobile Number
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  We've sent a 6-digit OTP to your mobile number:
                  <br />
                  <strong>{onboardingData.countryCode || '+91'} {onboardingData.mobileNumber}</strong>
                </Typography>
                
                <TextField
                  fullWidth
                  label="Enter 6-digit OTP"
                  value={mobileOtp}
                  onChange={(e) => setMobileOtp(e.target.value)}
                  inputProps={{ maxLength: 6 }}
                  required
                  sx={{ 
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '&:hover fieldset': { borderColor: 'var(--primary)' },
                      '&.Mui-focused fieldset': { borderColor: 'var(--primary)' },
                    },
                  }}
                  InputProps={{
                    startAdornment: <AutoAwesome sx={{ mr: 1, color: 'var(--primary)' }} />,
                  }}
                />
                
                <Typography variant="body2" color="text.secondary">
                  Didn't receive the OTP? 
                  <Button 
                    variant="text" 
                    onClick={handleSendMobileOTP}
                    disabled={loading}
                    sx={{ color: 'var(--primary)', textTransform: 'none' }}
                  >
                    Resend OTP
                  </Button>
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
              <Button 
                onClick={() => setMobileOtpDialogOpen(false)} 
                variant="outlined"
                sx={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleVerifyMobileOTP} 
                variant="contained"
                disabled={mobileOtp.length !== 6 || loading}
                sx={{ 
                  backgroundColor: 'var(--primary)',
                  '&:hover': { backgroundColor: 'var(--hover)' },
                  textTransform: 'none',
                  fontWeight: 'bold',
                }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : 'Verify OTP'}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Container>
    </Box>
  );
} 