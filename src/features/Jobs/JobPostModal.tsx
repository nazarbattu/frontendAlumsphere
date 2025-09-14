'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogContent, DialogActions, Box, Typography, TextField, Button, IconButton, MenuItem, CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import Autocomplete from '@mui/material/Autocomplete';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ClearbitCompanySearch from '../../components/UI/ClearbitCompanySearch';
import LocationSearch from '../../components/UI/LocationSearch';
import { createJobPost, updateJobPost } from '../../services/jobs';
import { useToast } from '../../components/UI/Toast';
import { useUser } from '../../contexts/UserContext';

// Consistent input field styling
const inputFieldStyles = (hasError?: boolean) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'transparent',
    borderRadius: '8px',
    fontSize: { xs: '0.9rem', sm: '1rem' },
    fontWeight: 500,
    '& fieldset': {
      borderColor: hasError ? 'var(--error)' : 'var(--border)',
      borderWidth: '1px',
    },
    '&:hover fieldset': {
      borderColor: hasError ? 'var(--error)' : 'var(--primary)',
    },
    '&.Mui-focused fieldset': {
      borderColor: hasError ? 'var(--error)' : 'var(--primary)',
      borderWidth: '1px',
    },
    '&.Mui-focused': {
      boxShadow: hasError ? '0 0 0 2px rgba(209, 69, 69, 0.1)' : '0 0 0 2px rgba(51, 5, 54, 0.1)',
    },
  },
  '& .MuiInputLabel-root': {
    color: hasError ? 'var(--error)' : '#1a1a1a',
    fontSize: { xs: '0.9rem', sm: '1rem' },
    fontWeight: 500,
    '&.Mui-focused': {
      color: hasError ? 'var(--error)' : 'var(--primary)',
    },
  },
  '& .MuiInputBase-input': {
    color: '#1a1a1a',
    '&::placeholder': {
      color: '#666666',
      opacity: 1,
    },
  },
});

// Consistent label styling
const labelStyles = {
  fontWeight: 600,
  mb: 1,
  color: '#1a1a1a',
  fontSize: { xs: '0.9rem', sm: '1rem' },
  display: 'flex',
  alignItems: 'center',
  gap: 0.5,
};

// Consistent section styling
const sectionStyles = {
  display: 'flex',
  flexDirection: { xs: 'column', md: 'row' },
  gap: { xs: 2, md: 3 },
  mb: 3,
};

interface JobPostModalProps {
  open: boolean;
  onClose: () => void;
  onJobPosted?: (newJob: any) => void;
  editMode?: boolean;
  jobData?: any;
  jobId?: string | null;
}

const JobPostModal: React.FC<JobPostModalProps> = ({ open, onClose, onJobPosted, editMode = false, jobData, jobId }) => {
  const { showToast } = useToast();
  const { user } = useUser();
  const [company, setCompany] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [companyLogo, setCompanyLogo] = useState<string>('');
  const [position, setPosition] = useState('');
  const [expFrom, setExpFrom] = useState('');
  const [expTo, setExpTo] = useState('');
  const [jobLink, setJobLink] = useState('');
  const [mode, setMode] = useState('');
  const [location, setLocation] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
  const [locationData, setLocationData] = useState<{
    city?: string;
    state?: string;
    country?: string;
    type?: string;
  }>({});
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  // Prefill form when in edit mode
  useEffect(() => {
    if (editMode && jobData) {
      setCompany(jobData.company || '');
      setSelectedCompany({ name: jobData.company, logo: jobData.companyLogo });
      setCompanyLogo(jobData.companyLogo || '');
      setPosition(jobData.title || '');
      setExpFrom(jobData.experienceMin?.toString() || '');
      setExpTo(jobData.experienceMax?.toString() || '');
      setJobLink(jobData.jobLink || '');
      setMode(jobData.type?.toLowerCase() || '');
      setDescription(jobData.description || '');
    }
  }, [editMode, jobData]);
  
  // Validation error states
  const [errors, setErrors] = useState<{
    company?: string;
    position?: string;
    expFrom?: string;
    expTo?: string;
    jobLink?: string;
    mode?: string;
    description?: string;
    location?: string;
    general?: string;
  }>({});

  const validateField = (field: string, value: string) => {
    switch (field) {
      case 'company':
        return value.trim() ? '' : 'Company name is required';
      case 'position':
        return value.trim() ? '' : 'Job position is required';
      case 'expFrom':
        if (!value.trim()) return 'Experience from is required';
        const fromValue = parseInt(value);
        if (isNaN(fromValue) || fromValue < 0) return 'Experience from must be 0 or greater';
        return '';
      case 'expTo':
        if (!value.trim()) return 'Experience to is required';
        const toValue = parseInt(value);
        if (isNaN(toValue) || toValue < 1) return 'Experience to must be 1 or greater';
        return '';
      case 'jobLink':
        if (!value.trim()) return 'Job link is required';
        try {
          const url = new URL(value);
          if (!url.protocol || !url.hostname) {
            return 'Please enter a valid job link (e.g., https://example.com/job)';
          }
        } catch (error) {
          return 'Please enter a valid job link (e.g., https://example.com/job)';
        }
        return '';
      case 'mode':
        return value.trim() ? '' : 'Work mode is required';
      case 'description':
        return value.trim() ? '' : 'Job description is required';
      default:
        return '';
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
    
    // Update the corresponding state
    switch (field) {
      case 'company':
        setCompany(value);
        break;
      case 'position':
        setPosition(value);
        break;
      case 'expFrom':
        setExpFrom(value);
        break;
      case 'expTo':
        setExpTo(value);
        break;
      case 'jobLink':
        setJobLink(value);
        break;
      case 'mode':
        setMode(value);
        break;
      case 'location':
        setLocation(value);
        break;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files).filter(f => f.type === 'application/pdf');
      if (selectedFiles.length !== e.target.files.length) {
        setErrors(prev => ({ 
          ...prev, 
          general: 'Only PDF files are supported. Non-PDF files were ignored.' 
        }));
        // Clear the general error after 5 seconds
        setTimeout(() => setErrors(prev => ({ ...prev, general: undefined })), 5000);
      }
      setFiles(prev => [...prev, ...selectedFiles]);
    }
  };

  const handleRemoveFile = (idx: number) => {
    setFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleClearForm = () => {
    setCompany('');
    setSelectedCompany(null);
    setCompanyLogo('');
    setPosition('');
    setExpFrom('');
    setExpTo('');
    setJobLink('');
    setMode('');
    setLocation('');
    setSelectedLocation(null);
    setDescription('');
    setFiles([]);
    setLocationData({});
    setErrors({});
  };

  const handleOpenPdf = (file: File) => {
    const url = URL.createObjectURL(file);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 1000 * 60); // Clean up after 1 min
  };

  const handlePost = async () => {
    // Clear previous errors
    setErrors({});

    // Validate all required fields
    const newErrors: typeof errors = {};
    const fields = ['company', 'position', 'expFrom', 'expTo', 'jobLink', 'mode', 'description'];
    
    fields.forEach(field => {
      const value = field === 'company' ? company :
                   field === 'position' ? position :
                   field === 'expFrom' ? expFrom :
                   field === 'expTo' ? expTo :
                   field === 'jobLink' ? jobLink :
                   field === 'mode' ? mode :
                   field === 'description' ? description : '';
      
      const error = validateField(field, value);
      if (error) {
        newErrors[field as keyof typeof errors] = error;
      }
    });

    // Cross-validation: experience from <= experience to
    if (expFrom && expTo) {
      const fromValue = parseInt(expFrom);
      const toValue = parseInt(expTo);
      if (!isNaN(fromValue) && !isNaN(toValue) && fromValue > toValue) {
        newErrors.expFrom = 'Experience from must be less than or equal to experience to';
        newErrors.expTo = 'Experience to must be greater than or equal to experience from';
      }
    }

    // If there are validation errors, show them and don't proceed
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      // Prepare job data for new API
      const jobData = {
        company: company,
        position: position,
        mode: mode.toUpperCase(), // Convert to uppercase as required by API
        companyLogo: companyLogo || undefined,
        experienceMin: parseInt(expFrom),
        experienceMax: parseInt(expTo),
        jobLink: jobLink || undefined,
        city: locationData.city || undefined,
        state: locationData.state || undefined,
        country: locationData.country || undefined,
        description: description || undefined,
        files: files.length > 0 ? files.map(f => f.name).join(',') : undefined,
      };

      // Call API based on mode
      let response;
      if (editMode && jobId) {
        // For edit mode, still use the old API for now
        const formData = new FormData();
        formData.append('company', JSON.stringify({ company: company, logo: companyLogo || '' }));
        formData.append('position', position);
        formData.append('experience', JSON.stringify({ min: parseInt(expFrom), max: parseInt(expTo) }));
        formData.append('mode', mode);
        formData.append('status', 'active');
        formData.append('jobLink', jobLink);
        formData.append('description', description);
        response = await updateJobPost(jobId, formData);
        showToast('Job updated successfully!', 'success');
        
        // For edit mode, create updated job data with form values
        const updatedJobData = {
          ...jobData, // Keep existing data like createdBy, postedAt, etc.
          company: company, // String value for display
          companyLogo: companyLogo,
          title: position,
          experienceMin: parseInt(expFrom),
          experienceMax: parseInt(expTo),
          jobLink: jobLink,
          type: mode,
          description: description,
          // Update the job details with form data
          position: position,
          mode: mode,
          experience: {
            min: parseInt(expFrom),
            max: parseInt(expTo)
          }
        };
        
        // Reset form
        handleClearForm();
        
        // Close modal
        onClose();
        
        // Pass updated job data to parent
        if (onJobPosted) {
          onJobPosted(updatedJobData);
        }
      } else {
        response = await createJobPost(jobData);
        showToast('Job posted successfully!', 'success');
        
        // Reset form
        handleClearForm();
        
        // Close modal
        onClose();
        
        // Refresh job list - map the new response format
        if (onJobPosted) {
          const mappedJob = {
            id: response.data.jobId.toString(),
            title: response.data.position,
            company: response.data.company,
            companyLogo: response.data.companyLogo,
            location: `${response.data.city}, ${response.data.state}, ${response.data.country}`,
            type: response.data.mode.toLowerCase(),
            experience: `${response.data.experienceMin}-${response.data.experienceMax} years`,
            experienceMin: response.data.experienceMin,
            experienceMax: response.data.experienceMax,
            jobLink: response.data.jobLink,
            description: response.data.description,
            postedBy: response.data.postedByName,
            postedById: response.data.postedById.toString(),
            createdBy: response.data.postedById.toString(),
            status: response.data.status.toLowerCase(),
            files: response.data.files ? response.data.files.split(',') : []
          };
          onJobPosted(mappedJob);
        }
      }
      
    } catch (error) {
      console.error('Error posting job:', error);
      showToast(error instanceof Error ? error.message : 'Failed to post job. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const modeOptions = [
    { value: 'onsite', label: 'Onsite' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'remote', label: 'Remote' },
  ];

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth={true} 
      scroll="body"
      PaperProps={{
        sx: {
          borderRadius: '16px',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          border: '1px solid var(--border)',
        }
      }}
    >
      {/* Header with theme colors */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        px: { xs: 2, sm: 3 }, 
        py: { xs: 0.75, sm: 1 }, 
        background: 'var(--primary)', 
        color: 'var(--text-on-dark)',
        borderTopLeftRadius: '16px',
        borderTopRightRadius: '16px'
      }}>
        <Typography variant="h6" sx={{ 
          flex: 1, 
          textAlign: 'center', 
          fontWeight: 700, 
          alignSelf: 'center',
          fontSize: { xs: '0.95rem', sm: '1.1rem' }
        }}>
          Post New Job
        </Typography>
        <IconButton 
          onClick={onClose} 
          sx={{ 
            alignSelf: 'center', 
            ml: 2,
            color: 'var(--text-on-dark)',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              transform: 'scale(1.1)',
            },
            transition: 'all var(--transition-fast)',
          }}
        >
          <CloseIcon />
        </IconButton>
      </Box>
      
      <DialogContent sx={{ 
        pt: 0, 
        maxHeight: '70vh', 
        overflowY: 'auto', 
        background: 'white', 
        borderBottomLeftRadius: '16px', 
        borderBottomRightRadius: '16px', 
        p: 0 
      }}>
        <Box sx={{ width: '100%', p: { xs: 2, sm: 3 } }}>
          {/* Company & Position */}
          <Box sx={sectionStyles}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={labelStyles}>
                Company <span style={{ color: 'var(--error)' }}>*</span>
              </Typography>
              <ClearbitCompanySearch
                value={company}
                onChange={(value) => handleFieldChange('company', value)}
                onCompanySelect={(selectedCompany) => {
                  setSelectedCompany(selectedCompany);
                  setCompanyLogo(selectedCompany.logo || '');
                  // Clear company error when a company is selected
                  if (errors.company) {
                    setErrors(prev => ({ ...prev, company: undefined }));
                  }
                }}
                placeholder="Type to search company..."
              />
              {errors.company && (
                <Typography variant="caption" color="var(--error)" sx={{ mt: 0.5 }}>
                  {errors.company}
                </Typography>
              )}
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={labelStyles}>
                Position <span style={{ color: 'var(--error)' }}>*</span>
              </Typography>
              <TextField
                variant="outlined"
                required
                fullWidth
                value={position}
                onChange={e => handleFieldChange('position', e.target.value)}
                placeholder="e.g., Senior Frontend Developer"
                sx={inputFieldStyles(!!errors.position)}
              />
              {errors.position && (
                <Typography variant="caption" color="var(--error)" sx={{ mt: 0.5 }}>
                  {errors.position}
                </Typography>
              )}
            </Box>
          </Box>
          
          {/* Years of Experience & Job Link */}
          <Box sx={sectionStyles}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={labelStyles}>
                Years of Experience <span style={{ color: 'var(--error)' }}>*</span>
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  variant="outlined"
                  required
                  fullWidth
                  value={expFrom}
                  onChange={e => {
                    const inputValue = e.target.value;
                    // Only allow digits
                    if (inputValue === '' || /^\d+$/.test(inputValue)) {
                      setExpFrom(inputValue);
                    }
                  }}
                  placeholder="From"
                  type="number"
                  inputMode="numeric"
                  sx={inputFieldStyles(!!errors.expFrom)}
                />
                <TextField
                  variant="outlined"
                  required
                  fullWidth
                  value={expTo}
                  onChange={e => {
                    const inputValue = e.target.value;
                    // Only allow digits
                    if (inputValue === '' || /^\d+$/.test(inputValue)) {
                      setExpTo(inputValue);
                    }
                  }}
                  placeholder="To"
                  type="number"
                  inputMode="numeric"
                  sx={inputFieldStyles(!!errors.expTo)}
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                {errors.expFrom && (
                  <Typography variant="caption" color="var(--error)" sx={{ flex: 1 }}>
                    {errors.expFrom}
                  </Typography>
                )}
                {errors.expTo && (
                  <Typography variant="caption" color="var(--error)" sx={{ flex: 1 }}>
                    {errors.expTo}
                  </Typography>
                )}
              </Box>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={labelStyles}>
                Job Link <span style={{ color: 'var(--error)' }}>*</span>
              </Typography>
              <TextField
                variant="outlined"
                required
                fullWidth
                value={jobLink}
                onChange={e => handleFieldChange('jobLink', e.target.value)}
                placeholder="https://example.com/job-application"
                type="url"
                sx={inputFieldStyles(!!errors.jobLink)}
              />
              {errors.jobLink && (
                <Typography variant="caption" color="var(--error)" sx={{ mt: 0.5 }}>
                  {errors.jobLink}
                </Typography>
              )}
            </Box>
          </Box>
          
          {/* Mode & Location */}
          <Box sx={sectionStyles}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={labelStyles}>
                Work Mode <span style={{ color: 'var(--error)' }}>*</span>
              </Typography>
              <TextField
                select
                variant="outlined"
                required
                fullWidth
                value={mode}
                onChange={e => handleFieldChange('mode', e.target.value)}
                placeholder="Select work mode"
                sx={inputFieldStyles(!!errors.mode)}
              >
                {modeOptions.map((opt: { value: string; label: string }) => (
                  <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                ))}
              </TextField>
              {errors.mode && (
                <Typography variant="caption" color="var(--error)" sx={{ mt: 0.5 }}>
                  {errors.mode}
                </Typography>
              )}
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={labelStyles}>
                Location <span style={{ color: 'var(--error)' }}>*</span>
              </Typography>
              <LocationSearch
                value={location}
                onChange={(value) => handleFieldChange('location', value)}
                onLocationSelect={(selectedLocation) => {
                  setSelectedLocation(selectedLocation);
                  setLocationData({
                    city: selectedLocation.city,
                    state: selectedLocation.state,
                    country: selectedLocation.country,
                    type: selectedLocation.type
                  });
                  // Clear location error when a location is selected
                  if (errors.location) {
                    setErrors(prev => ({ ...prev, location: undefined }));
                  }
                }}
                placeholder="Type to search location..."
              />
              {errors.location && (
                <Typography variant="caption" color="var(--error)" sx={{ mt: 0.5 }}>
                  {errors.location}
                </Typography>
              )}
            </Box>
          </Box>
          
          {/* Description (full width) */}
          <Box sx={{ mb: 3 }}>
            <Typography sx={labelStyles}>
              Job Description
            </Typography>
            <TextField
              variant="outlined"
              fullWidth
              multiline
              minRows={4}
              maxRows={8}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the job role, responsibilities, requirements, benefits, etc."
              sx={inputFieldStyles(false)}
            />
          </Box>
          
          {/* Attach File (full width) */}
          <Box sx={{ mb: 3 }}>
            <Typography sx={labelStyles}>
              Attach Files (PDF only)
            </Typography>
            <Button
              variant="outlined"
              component="label"
              startIcon={<AttachFileIcon />}
              sx={{ 
                textTransform: 'none', 
                fontWeight: 600,
                borderRadius: '8px',
                borderColor: 'var(--primary)',
                color: 'var(--primary)',
                px: 3,
                py: 1.5,
                fontSize: { xs: '0.9rem', sm: '1rem' },
                '&:hover': {
                  borderColor: 'var(--accent)',
                  backgroundColor: 'rgba(173, 93, 185, 0.04)',
                  transform: 'translateY(-1px)',
                  boxShadow: 'var(--shadow-sm)',
                },
                transition: 'all var(--transition-fast)',
              }}
            >
              Upload PDF Files
              <input
                type="file"
                accept="application/pdf"
                hidden
                multiple
                onChange={handleFileChange}
              />
            </Button>
            {files.length > 0 && (
              <Box sx={{ 
                display: 'flex', 
                gap: { xs: 2, sm: 3 }, 
                mt: 2,
                flexWrap: 'wrap'
              }}>
                {files.map((file, idx) => (
                  <Box key={file.name + idx} sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    minWidth: 80, 
                    position: 'relative',
                    p: 1.5,
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'white',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all var(--transition-fast)',
                    '&:hover': {
                      boxShadow: 'var(--shadow-md)',
                      transform: 'translateY(-2px)',
                    }
                  }}>
                    <IconButton
                      size="small"
                      sx={{ 
                        position: 'absolute', 
                        top: -8, 
                        right: -8, 
                        zIndex: 2, 
                        background: 'white', 
                        boxShadow: 'var(--shadow-sm)', 
                        p: '2px',
                        color: 'var(--error)',
                        '&:hover': {
                          backgroundColor: 'var(--error)',
                          color: 'white',
                          transform: 'scale(1.1)',
                        },
                        transition: 'all var(--transition-fast)',
                      }}
                      onClick={() => handleRemoveFile(idx)}
                      aria-label={`Remove ${file.name}`}
                    >
                      <CloseIcon fontSize="inherit" sx={{ fontSize: 16 }} />
                    </IconButton>
                    <Box
                      sx={{ 
                        cursor: 'pointer', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center' 
                      }}
                      onClick={() => handleOpenPdf(file)}
                      tabIndex={0}
                      role="button"
                      aria-label={`Open ${file.name}`}
                    >
                      <PictureAsPdfIcon sx={{ fontSize: 40, color: 'var(--error)' }} />
                    </Box>
                    <Typography variant="caption" sx={{ 
                      mt: 1, 
                      textAlign: 'center', 
                      wordBreak: 'break-all',
                      color: '#1a1a1a',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                    }}>
                      {file.name}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
            {errors.general && (
              <Typography variant="caption" color="var(--error)" sx={{ mt: 0.5 }}>
                {errors.general}
              </Typography>
            )}
          </Box>
        </Box>
        
        {/* Button Section with theme colors */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          alignItems: 'center',
          gap: 2,
          borderTop: '1px solid var(--border)',
          borderRadius: '0 0 16px 16px', 
          p: { xs: 1.5, sm: 2 }, 
          mt: 0 
        }}>
          <Button
            variant="outlined"
            disabled={loading}
            onClick={handleClearForm}
            sx={{ 
              borderColor: 'var(--border)',
              color: '#666666',
              textTransform: 'none', 
              fontWeight: 600, 
              borderRadius: '12px', 
              minWidth: 120,
              px: 3,
              py: 1.25,
              fontSize: { xs: '0.9rem', sm: '1rem' },
              '&:hover': { 
                borderColor: 'var(--primary)',
                color: 'var(--primary)',
                backgroundColor: 'rgba(51, 5, 54, 0.04)',
                transform: 'translateY(-1px)',
                boxShadow: 'var(--shadow-sm)'
              },
              '&:disabled': {
                borderColor: 'var(--disabled)',
                color: 'var(--disabled)',
                transform: 'none',
                boxShadow: 'none'
              },
              transition: 'all var(--transition-fast)',
            }}
          >
            Clear All
          </Button>
          
          <Button
            variant="contained"
            disabled={loading}
            sx={{ 
              background: 'var(--accent)', 
              textTransform: 'none', 
              fontWeight: 700, 
              borderRadius: '12px', 
              minWidth: 140,
              px: 4,
              py: 1.25,
              fontSize: { xs: '0.9rem', sm: '1rem' },
              color: 'white',
              '&:hover': { 
                background: 'var(--hover)',
                transform: 'translateY(-2px)',
                boxShadow: 'var(--shadow-lg)'
              },
              '&:disabled': {
                background: 'var(--disabled)',
                transform: 'none',
                boxShadow: 'none'
              },
              transition: 'all var(--transition-fast)',
            }}
            onClick={handlePost}
          >
            {loading ? (
              <>
                <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                {editMode ? 'Updating...' : 'Posting...'}
              </>
            ) : (
              editMode ? 'Update Job' : 'Post Job'
            )}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default JobPostModal; 