'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Container,
  Alert,
  Fade,
  keyframes,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import {
  Email as EmailIcon,
  Security as SecurityIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { requestAdminLoginOtp, adminLogin } from '@/services/adminAuth';

const floatAnimation = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
`;

const pulseAnimation = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

const AlumLoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

  const handleEmailSubmit = async () => {
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await requestAdminLoginOtp({
        email: email.trim()
      });

      if (response.statusCode === '10000') {
        setSuccess('OTP sent successfully! Check your email.');
        setStep('otp');
      } else if (response.statusCode === '10001') {
        setError('User not found. Please check your email address.');
      } else {
        setError(response.message || 'Failed to send OTP. Please try again.');
      }
    } catch (error) {
      console.error('API Error:', error);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

    const handleOtpSubmit = async () => {
    if (!otp.trim()) {
      setError('Please enter the OTP.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await adminLogin({
        email: email.trim(),
        otp: parseInt(otp)
      });

      if (response.statusCode === '10000' && 'data' in response) {
        setSuccess('Login successful! Redirecting...');
        
        // Store admin auth state and user data
        localStorage.setItem('alumAdminAuth', 'true');
        localStorage.setItem('adminAuthToken', response.data.tokens.accessToken);
        localStorage.setItem('adminRefreshToken', response.data.tokens.refreshToken);
        localStorage.setItem('adminUserData', JSON.stringify(response.data.user));
        
        setTimeout(() => {
          router.push('/alumadmin/auth/colleges');
        }, 1000);
      } else if (response.statusCode === '10001') {
        setError('Invalid OTP.');
      } else {
        setError(response.message || 'Failed to verify OTP. Please try again.');
      }
    } catch (error) {
      console.error('OTP Verification API Error:', error);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const response = await requestAdminLoginOtp({
        email: email.trim()
      });

      if (response.statusCode === '10000') {
        setSuccess('OTP resent successfully! Check your email.');
      } else if (response.statusCode === '10001') {
        setError('User not found. Please check your email address.');
      } else {
        setError(response.message || 'Failed to resend OTP. Please try again.');
      }
    } catch (error) {
      console.error('API Error:', error);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #4c064c 0%, #6a0d6a 50%, #4c064c 100%)',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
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
      
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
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
          }}>
            {/* Header */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Box sx={{
                width: 80,
                height: 80,
                borderRadius: '20px',
                background: 'linear-gradient(45deg, #8e2de2, #4a00e0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
                boxShadow: '0 10px 40px rgba(76, 6, 76, 0.5)',
                animation: `${pulseAnimation} 4s ease-in-out infinite`,
              }}>
                <SchoolIcon sx={{ fontSize: 48, color: 'white' }} />
              </Box>
              
              <Typography variant="h3" sx={{ 
                fontWeight: 900,
                color: '#2C3E50',
                mb: 1,
              }}>
                AlumSphere Admin
              </Typography>
              
              <Typography variant="body1" sx={{ 
                color: '#7F8C8D',
                fontWeight: 500,
              }}>
                🔐 Secure Admin Access
              </Typography>
            </Box>

            {/* Error/Success Messages */}
            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}
            
            {success && (
              <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                {success}
              </Alert>
            )}

            {/* Email Step */}
            {step === 'email' && (
              <Box>
                <Typography variant="h5" sx={{ 
                  fontWeight: 700,
                  mb: 3,
                  color: '#2C3E50',
                  textAlign: 'center',
                }}>
                  📧 Enter Your Email
                </Typography>
                
                <TextField
                  fullWidth
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@college.edu"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon sx={{ color: '#8e2de2' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    mb: 4,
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
                  onKeyPress={(e) => e.key === 'Enter' && handleEmailSubmit()}
                />
                
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleEmailSubmit}
                  disabled={isLoading}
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
                >
                  {isLoading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={20} sx={{ color: 'white' }} />
                      Sending OTP...
                    </Box>
                  ) : (
                    '🚀 Send OTP'
                  )}
                </Button>
              </Box>
            )}

            {/* OTP Step */}
            {step === 'otp' && (
              <Box>
                <Typography variant="h5" sx={{ 
                  fontWeight: 700,
                  mb: 2,
                  color: '#2C3E50',
                  textAlign: 'center',
                }}>
                  🔐 Enter OTP
                </Typography>
                
                <Typography variant="body2" sx={{ 
                  color: '#7F8C8D',
                  textAlign: 'center',
                  mb: 3,
                }}>
                  We've sent a 6-digit code to <strong>{email}</strong>
                </Typography>
                
                <TextField
                  fullWidth
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  inputProps={{ 
                    maxLength: 6,
                    style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SecurityIcon sx={{ color: '#8e2de2' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    mb: 3,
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
                  onKeyPress={(e) => e.key === 'Enter' && handleOtpSubmit()}
                />
                
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleOtpSubmit}
                  disabled={isLoading}
                  sx={{
                    background: 'linear-gradient(45deg, #8e2de2, #4a00e0)',
                    color: 'white',
                    py: 2,
                    borderRadius: 3,
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    textTransform: 'none',
                    boxShadow: '0 8px 32px rgba(76, 6, 76, 0.4)',
                    mb: 2,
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
                >
                  {isLoading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CircularProgress size={20} sx={{ color: 'white' }} />
                      Verifying...
                    </Box>
                  ) : (
                    '✅ Verify & Login'
                  )}
                </Button>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Button
                    variant="text"
                    onClick={() => setStep('email')}
                    sx={{ color: '#8e2de2', fontWeight: 'bold', textTransform: 'none' }}
                  >
                    ← Back to Email
                  </Button>
                  
                  <Button
                    variant="text"
                    onClick={handleResendOtp}
                    disabled={isLoading}
                    sx={{ color: '#8e2de2', fontWeight: 'bold', textTransform: 'none' }}
                  >
                    🔄 Resend OTP
                  </Button>
                </Box>
              </Box>
            )}
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
};

export default AlumLoginPage; 