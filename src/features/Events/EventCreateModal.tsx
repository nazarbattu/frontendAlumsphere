'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Chip,
  IconButton,
  FormControlLabel,
  Switch,
  InputAdornment,
  Autocomplete,
  RadioGroup,
  Radio,
  FormLabel,
  Paper,
  Divider
} from '@mui/material';
import { 
  Close as CloseIcon,
  Event as EventIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Group as GroupIcon,
  AttachMoney as MoneyIcon,
  CalendarToday as CalendarIcon,
  Upload as UploadIcon,
  Download as DownloadIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

export interface Person {
  name: string;
  email: string;
  batch: string;
}

export interface EventData {
  title: string;
  type: string;
  customType?: string;
  startDate: Date;
  endDate?: Date;
  location: string;
  description: string;
  audience: {
    type: 'batches' | 'people' | 'email_list';
    selectedBatches?: string[];
    selectedPeople?: Person[];
    emailList?: string[];
    csvFile?: File;
  };
}

interface EventCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (eventData: EventData) => void;
  editingEvent?: any;
}

const EVENT_TYPES = [
  'Alumni Meetup',
  'Career Fair',
  'Networking Event',
  'Workshop',
  'Conference',
  'Seminar',
  'Social Event',
  'Other'
];

export default function EventCreateModal({
  open,
  onClose,
  onSubmit,
  editingEvent
}: EventCreateModalProps) {
  const [formData, setFormData] = useState<EventData>({
    title: '',
    type: 'Alumni Meetup',
    startDate: new Date(),
    endDate: undefined,
    location: '',
    description: '',
    audience: {
      type: 'batches',
      selectedBatches: [],
    selectedPeople: [],
      emailList: []
    }
  });

  const [isAllDay, setIsAllDay] = useState(false);
  const [locationSuggestions, setLocationSuggestions] = useState<string[]>([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  
  // Mock data for audience selection
  const availableBatches = ['2020 Batch', '2021 Batch', '2022 Batch', '2023 Batch', '2024 Batch'];
  const availablePeople = [
    { name: 'John Doe', email: 'john.doe@alumsphere.com', batch: 'Y-20 Batch' },
    { name: 'Jane Smith', email: 'jane.smith@alumsphere.com', batch: 'Y-19 Batch' },
    { name: 'Alice Johnson', email: 'alice.johnson@alumsphere.com', batch: 'Y-21 Batch' },
    { name: 'Bob Wilson', email: 'bob.wilson@alumsphere.com', batch: 'Y-18 Batch' },
    { name: 'Charlie Brown', email: 'charlie.brown@alumsphere.com', batch: 'Y-22 Batch' },
    { name: 'Diana Prince', email: 'diana.prince@alumsphere.com', batch: 'Y-20 Batch' },
    { name: 'Eve Wilson', email: 'eve.wilson@alumsphere.com', batch: 'Y-19 Batch' },
    { name: 'Mike Johnson', email: 'mike.johnson@alumsphere.com', batch: 'Y-21 Batch' },
    { name: 'Sarah Wilson', email: 'sarah.wilson@alumsphere.com', batch: 'Y-20 Batch' },
    { name: 'David Brown', email: 'david.brown@alumsphere.com', batch: 'Y-22 Batch' }
  ];

  // Location API function
  const fetchLocationSuggestions = async (query: string) => {
    if (query.length < 2) return;
    
    setLocationLoading(true);
    try {
      // Using Nominatim (OpenStreetMap) free geocoding API
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      );
      const data = await response.json();
      const suggestions = data.map((item: any) => item.display_name) || [];
      setLocationSuggestions(suggestions);
    } catch (error) {
      console.error('Error fetching location suggestions:', error);
      // Fallback to basic suggestions
      setLocationSuggestions([
        'Virtual Event',
        'New York, NY, USA',
        'San Francisco, CA, USA',
        'London, UK',
        'Toronto, ON, Canada',
        'Los Angeles, CA, USA',
        'Chicago, IL, USA',
        'Boston, MA, USA'
      ]);
    } finally {
      setLocationLoading(false);
    }
  };

  // Validation functions
  const validateForm = () => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.title.trim()) {
      errors.title = 'Please fill in this field.';
    }
    
    if (!formData.location.trim()) {
      errors.location = 'Please fill in this field.';
    }
    
    if (!formData.description.trim()) {
      errors.description = 'Please fill in this field.';
    }
    
    if (formData.endDate && formData.endDate < formData.startDate) {
      errors.endDate = 'End date cannot be earlier than start date.';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  useEffect(() => {
    if (editingEvent) {
      setFormData({
        title: editingEvent.title || '',
        type: editingEvent.type || 'Alumni Meetup',
        startDate: editingEvent.date || new Date(),
        endDate: editingEvent.endDate || undefined,
        location: editingEvent.location || '',
        description: editingEvent.description || '',
        audience: {
          type: 'batches',
          selectedBatches: [],
        selectedPeople: [],
          emailList: []
        }
      });
    } else {
      setFormData({
        title: '',
        type: 'Alumni Meetup',
        startDate: new Date(),
        endDate: undefined,
        location: '',
        description: '',
        audience: {
          type: 'batches',
          selectedBatches: [],
        selectedPeople: [],
          emailList: []
        }
      });
    }
  }, [editingEvent, open]);

  const handleInputChange = (field: keyof EventData) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any
  ) => {
    const value = event.target.value;
    setFormData(prev => ({
        ...prev,
        [field]: value
    }));
    
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleDateChange = (field: 'startDate' | 'endDate') => (newDate: any) => {
    if (newDate) {
      const dateValue = newDate instanceof Date ? newDate : new Date(newDate.toDate());
      setFormData(prev => ({
        ...prev,
        [field]: dateValue
      }));
      
      // Clear validation error for this field
      if (validationErrors[field]) {
        setValidationErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }
    }
  };

  const handleAudienceTypeChange = (type: 'batches' | 'people' | 'email_list') => {
    setFormData(prev => ({
      ...prev,
      audience: {
        ...prev.audience,
        type,
        selectedBatches: type === 'batches' ? prev.audience.selectedBatches : [],
        selectedPeople: type === 'people' ? prev.audience.selectedPeople : [],
        emailList: type === 'email_list' ? prev.audience.emailList : []
      }
    }));
  };

  const handleBatchSelection = (batches: string[]) => {
    setFormData(prev => ({
      ...prev,
      audience: {
        ...prev.audience,
        selectedBatches: batches
      }
    }));
  };

  const handlePeopleSelection = (people: Person[]) => {
    setFormData(prev => ({
      ...prev,
      audience: {
        ...prev.audience,
        selectedPeople: people
      }
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        audience: {
          ...prev.audience,
          csvFile: file
        }
      }));
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = "email,name\njohn.doe@example.com,John Doe\njane.smith@example.com,Jane Smith";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_audience.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(formData);
      // Reset form data but don't close modal here
      // The parent component should handle closing the modal
      setFormData({
        title: '',
        type: 'Alumni Meetup',
        startDate: new Date(),
        endDate: undefined,
        location: '',
        description: '',
        audience: {
          type: 'batches',
          selectedBatches: [],
          selectedPeople: [],
          emailList: []
        }
      });
      setIsAllDay(false);
      setValidationErrors({});
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      type: 'Alumni Meetup',
      startDate: new Date(),
      endDate: undefined,
      location: '',
      description: '',
      audience: {
        type: 'batches',
        selectedBatches: [],
        selectedPeople: [],
        emailList: []
      }
    });
    setIsAllDay(false);
    setValidationErrors({});
    onClose();
  };

  const isFormValid = formData.title && formData.startDate && formData.location && formData.description && 
    (!formData.endDate || formData.endDate >= formData.startDate);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: '#1a1a1a',
          border: '1px solid #404040',
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle sx={{ 
        color: '#ffffff !important', 
        borderBottom: '1px solid #404040',
        pb: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        fontSize: '1.25rem',
        fontWeight: 600,
        '& .MuiDialogTitle-root': {
          color: '#ffffff !important'
        }
      }}>
        <EventIcon sx={{ color: '#4c064c' }} />
        Create New Event
        <IconButton
          onClick={handleClose}
          sx={{ 
            ml: 'auto', 
            color: '#ffffff',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.1)'
            }
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <Typography sx={{ 
        color: '#a0a0a0', 
        px: 3, 
        pt: 1, 
        pb: 2,
        fontSize: '0.9rem'
      }}>
        Fill in the details to create your event
      </Typography>

      <DialogContent sx={{ p: 3, backgroundColor: '#1a1a1a' }}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Grid container spacing={3}>
            {/* Event Title */}
            <Grid item xs={12}>
          <TextField
            fullWidth
                label="Event title"
            value={formData.title}
                onChange={handleInputChange('title')}
                placeholder="Enter event title"
            required
                error={!!validationErrors.title}
                helperText={validationErrors.title || ""}
            sx={{
              '& .MuiOutlinedInput-root': {
                    backgroundColor: '#2d2d2d',
                    '& fieldset': {
                      borderColor: '#404040',
                    },
                '&:hover fieldset': {
                      borderColor: '#666666',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4c064c !important',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#4c064c !important',
                },
              },
                  '& .MuiInputLabel-root': {
                    color: '#a0a0a0',
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#ffffff',
                  },
                  '& .MuiOutlinedInput-input': {
                    color: '#ffffff',
                  },
                  '& .MuiFormHelperText-root': {
                    color: '#ff6b6b',
                  }
                }}
              />
            </Grid>

            {/* Event Type */}
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel sx={{ color: '#ffffff' }}>Event Type</InputLabel>
                <Select
                  value={formData.type}
                  onChange={handleInputChange('type')}
                  label="Event Type"
                  sx={{
                    backgroundColor: '#2d2d2d',
                    color: '#ffffff',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#4c064c',
                      borderWidth: '2px',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#4c064c',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#4c064c',
                    },
                    '& .MuiSvgIcon-root': {
                      color: '#ffffff',
                    }
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        backgroundColor: '#ffffff',
                        '& .MuiMenuItem-root': {
                          color: '#000000',
                          '&.Mui-selected': {
                            backgroundColor: '#e3f2fd',
                            color: '#666666',
                          },
                          '&:hover': {
                            backgroundColor: '#f5f5f5',
                          }
                        }
                      }
                    }
                  }}
                >
                  {EVENT_TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Location */}
            <Grid item xs={12} sm={6}>
              <Autocomplete
                freeSolo
                options={locationSuggestions}
                loading={locationLoading}
                value={formData.location}
                onInputChange={(event, newValue) => {
                  setFormData(prev => ({ ...prev, location: newValue || '' }));
                  if (newValue) {
                    fetchLocationSuggestions(newValue);
                  }
                }}
                renderInput={(params) => (
          <TextField
                    {...params}
                    label="Location *"
                    placeholder="Enter event location"
            required
            error={!!validationErrors.location}
            helperText={validationErrors.location || ""}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocationIcon sx={{ color: '#4c064c' }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <>
                          {locationLoading ? <Typography>Loading...</Typography> : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
            sx={{
              '& .MuiOutlinedInput-root': {
                        backgroundColor: '#2d2d2d',
                        '& fieldset': {
                          borderColor: '#404040',
                        },
                '&:hover fieldset': {
                          borderColor: '#666666',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4c064c !important',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#4c064c !important',
                },
              },
                      '& .MuiInputLabel-root': {
                        color: '#a0a0a0',
                      },
                      '& .MuiInputLabel-root.Mui-focused': {
                        color: '#ffffff',
                      },
                      '& .MuiOutlinedInput-input': {
                        color: '#ffffff',
                      }
                    }}
                  />
                )}
                PaperComponent={({ children, ...other }) => (
                  <div {...other} style={{ 
                    backgroundColor: '#ffffff',
                    color: '#000000',
                    border: '1px solid #e0e0e0',
                    borderRadius: '4px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}>
                    {children}
                  </div>
                )}
                renderOption={(props, option) => (
                  <li {...props} style={{ 
                    color: '#000000',
                    padding: '8px 16px'
                  }}>
                    {option}
                  </li>
                )}
              />
            </Grid>

            {/* All Day Toggle */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isAllDay}
                    onChange={(e) => setIsAllDay(e.target.checked)}
                    sx={{
                      '& .MuiSwitch-switchBase.Mui-checked': {
                        color: '#4c064c'
                      },
                      '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                        backgroundColor: '#4c064c'
                      }
                    }}
                  />
                }
                label="All Day Event"
                sx={{ color: '#ffffff' }}
              />
            </Grid>

            {/* Start Date/Time */}
            <Grid item xs={12} sm={6}>
              <DateTimePicker
                label="Start Date & Time"
                value={formData.startDate}
                onChange={handleDateChange('startDate')}
                sx={{
                  width: '100%',
                      '& .MuiOutlinedInput-root': {
                    backgroundColor: '#2d2d2d',
                    '& fieldset': {
                      borderColor: '#404040',
                    },
                        '&:hover fieldset': {
                      borderColor: '#666666',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#4c064c !important',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#4c064c !important',
                        },
                      },
                  '& .MuiInputLabel-root': {
                    color: '#a0a0a0',
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#ffffff',
                  },
                  '& .MuiOutlinedInput-input': {
                    color: '#ffffff !important',
                  },
                  '& .MuiInputBase-input': {
                    color: '#ffffff !important',
                  },
                  '& .MuiInputBase-inputAdornedEnd': {
                    color: '#ffffff !important',
                  },
                  '& .MuiSvgIcon-root': {
                    color: '#ffffff !important',
                  }
                }}
                slotProps={{
                  textField: {
                    InputProps: {
                      style: { color: '#ffffff' }
                    }
                  }
                }}
              />
            </Grid>

            {/* End Date/Time */}
            <Grid item xs={12} sm={6}>
              <DateTimePicker
                label="End Date & Time"
                value={formData.endDate}
                onChange={handleDateChange('endDate')}
            sx={{
                  width: '100%',
              '& .MuiOutlinedInput-root': {
                    backgroundColor: '#2d2d2d',
                    '& fieldset': {
                      borderColor: validationErrors.endDate ? '#ff6b6b' : '#404040',
                    },
                '&:hover fieldset': {
                      borderColor: '#666666',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4c064c !important',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#4c064c !important',
                },
              },
                  '& .MuiInputLabel-root': {
                    color: '#a0a0a0',
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#ffffff',
                  },
                  '& .MuiOutlinedInput-input': {
                    color: '#ffffff !important',
                  },
                  '& .MuiInputBase-input': {
                    color: '#ffffff !important',
                  },
                  '& .MuiInputBase-inputAdornedEnd': {
                    color: '#ffffff !important',
                  },
                  '& .MuiSvgIcon-root': {
                    color: '#ffffff !important',
                  }
                }}
                slotProps={{
                  textField: {
                    InputProps: {
                      style: { color: '#ffffff' }
                    },
                    error: !!validationErrors.endDate,
                    helperText: validationErrors.endDate || ""
                  }
                }}
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12}>
            <TextField
              fullWidth
                multiline
                rows={4}
                label="Event Description *"
                value={formData.description}
                onChange={handleInputChange('description')}
                placeholder="Describe your event in detail..."
              required
                error={!!validationErrors.description}
                helperText={validationErrors.description || ""}
              sx={{
                '& .MuiOutlinedInput-root': {
                    backgroundColor: '#2d2d2d',
                    '& fieldset': {
                      borderColor: '#404040',
                    },
                  '&:hover fieldset': {
                      borderColor: '#666666',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#4c064c',
                  },
                },
                  '& .MuiInputLabel-root': {
                    color: '#a0a0a0',
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#ffffff',
                  },
                  '& .MuiOutlinedInput-input': {
                    color: '#ffffff',
                  },
                  '& .MuiFormHelperText-root': {
                    color: '#ff6b6b',
                  }
                }}
              />
            </Grid>

            {/* Audience Selection Section */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ color: '#ffffff', mb: 2, fontWeight: 600, mt: 2 }}>
                Select Audience
              </Typography>
            
            <FormControl component="fieldset" sx={{ mb: 3 }}>
              <RadioGroup
                  value={formData.audience.type}
                  onChange={(e) => handleAudienceTypeChange(e.target.value as 'batches' | 'people' | 'email_list')}
                sx={{ gap: 1 }}
              >
                <FormControlLabel
                  value="batches"
                    control={
                      <Radio
                        sx={{
                          color: '#4c064c',
                          '&.Mui-checked': {
                            color: '#4c064c',
                          },
                        }}
                      />
                    }
                  label="Send to specific batches"
                    sx={{ color: '#ffffff' }}
                />
                <FormControlLabel
                  value="people"
                    control={
                      <Radio
                        sx={{
                          color: '#4c064c',
                          '&.Mui-checked': {
                            color: '#4c064c',
                          },
                        }}
                      />
                    }
                  label="Send to specific people"
                    sx={{ color: '#ffffff' }}
                />
                <FormControlLabel
                    value="email_list"
                    control={
                      <Radio
                        sx={{
                          color: '#4c064c',
                          '&.Mui-checked': {
                            color: '#4c064c',
                          },
                        }}
                      />
                    }
                  label="Send to custom email list"
                    sx={{ color: '#ffffff' }}
                />
              </RadioGroup>
            </FormControl>

              {/* Batch Selection */}
              {formData.audience.type === 'batches' && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ color: '#ffffff', mb: 1, fontWeight: 500 }}>
                    Select Eligible Batches
                  </Typography>
                  <Autocomplete
                    multiple
                    options={availableBatches}
                    value={formData.audience.selectedBatches || []}
                    onChange={(_, newValue) => handleBatchSelection(newValue)}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                  variant="outlined"
                          label={option}
                          {...getTagProps({ index })}
                  sx={{
                            backgroundColor: 'rgba(76, 6, 76, 0.2)',
                            color: '#ffffff',
                    borderColor: '#4c064c',
                            '& .MuiChip-deleteIcon': {
                              color: '#ffffff',
                            },
                          }}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Search and select batches..."
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: '#2d2d2d',
                            '& fieldset': {
                              borderColor: '#4c064c',
                            },
                            '&:hover fieldset': {
                              borderColor: '#666666',
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: '#4c064c',
                            },
                          },
                          '& .MuiInputLabel-root': {
                            color: '#a0a0a0',
                            '&.Mui-focused': {
                              color: '#ffffff',
                            },
                          },
                          '& .MuiOutlinedInput-input': {
                            color: '#ffffff',
                          },
                        }}
                      />
                    )}
                    PaperComponent={({ children, ...other }) => (
                      <div {...other} style={{ 
                        backgroundColor: '#ffffff',
                        color: '#000000',
                        border: '1px solid #e0e0e0',
                        borderRadius: '4px',
                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                      }}>
                        {children}
                      </div>
                    )}
                    renderOption={(props, option) => (
                      <li {...props} style={{ color: '#000000', padding: '8px 16px' }}>
                        {option}
                      </li>
                    )}
                  />
              </Box>
            )}

              {/* People Selection */}
              {formData.audience.type === 'people' && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ color: '#ffffff', mb: 1, fontWeight: 500 }}>
                    Select People
                  </Typography>
                  <Autocomplete
                    multiple
                    options={availablePeople}
                    value={formData.audience.selectedPeople || []}
                    onChange={(_, newValue) => handlePeopleSelection(newValue)}
                    getOptionLabel={(option) => option.name}
                    isOptionEqualToValue={(option, value) => option.email === value.email}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          variant="outlined"
                          label={option.name}
                          {...getTagProps({ index })}
                          sx={{
                            backgroundColor: 'rgba(76, 6, 76, 0.2)',
                            color: '#ffffff',
                            borderColor: '#4c064c',
                            '& .MuiChip-deleteIcon': {
                              color: '#ffffff',
                            },
                          }}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Search and select people..."
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: '#2d2d2d',
                            '& fieldset': {
                              borderColor: '#4c064c',
                            },
                            '&:hover fieldset': {
                              borderColor: '#666666',
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: '#4c064c',
                            },
                          },
                          '& .MuiInputLabel-root': {
                            color: '#a0a0a0',
                            '&.Mui-focused': {
                              color: '#ffffff',
                            },
                          },
                          '& .MuiOutlinedInput-input': {
                            color: '#ffffff',
                          },
                        }}
                      />
                    )}
                    PaperComponent={({ children, ...other }) => (
                      <div {...other} style={{ 
                        backgroundColor: '#ffffff',
                        color: '#000000',
                        border: '1px solid #e0e0e0',
                        borderRadius: '4px',
                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                      }}>
                        {children}
                      </div>
                    )}
                    renderOption={(props, option) => (
                      <li {...props} style={{ color: '#000000', padding: '12px 16px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              backgroundColor: '#4c064c',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontWeight: 'bold',
                              fontSize: '1rem',
                              flexShrink: 0,
                            }}
                          >
                            {option.name.charAt(0)}
                          </Box>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body1" sx={{ fontWeight: 600, color: '#000000', mb: 0.5 }}>
                              {option.name}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#666666', fontSize: '0.875rem' }}>
                              {option.batch} • {option.email}
                            </Typography>
                          </Box>
                        </Box>
                      </li>
                    )}
                  />
                </Box>
              )}

              {/* Email List Upload */}
              {formData.audience.type === 'email_list' && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ color: '#ffffff', mb: 2, fontWeight: 500 }}>
                  Bulk Email Upload
                </Typography>
                
                    <Paper
                      sx={{
                      p: 3,
                        textAlign: 'center',
                      backgroundColor: 'rgba(76, 6, 76, 0.1)',
                      border: '2px dashed #4c064c',
                      borderRadius: 2,
                        cursor: 'pointer',
                        '&:hover': {
                        backgroundColor: 'rgba(76, 6, 76, 0.2)',
                      },
                    }}
                    onClick={() => document.getElementById('csv-upload')?.click()}
                  >
                    <input
                      id="csv-upload"
                      type="file"
                      accept=".csv"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                        <Box
                          sx={{
                          width: 48,
                          height: 48,
                            borderRadius: 1,
                          backgroundColor: '#4c064c',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                          }}
                        >
                        <AddIcon />
                            </Box>
                      <Typography variant="body2" sx={{ color: '#a0a0a0', fontWeight: 500 }}>
                        UPLOAD A SINGLE BULK CSV
                        </Typography>
                      {formData.audience.csvFile && (
                        <Typography variant="body2" sx={{ color: '#4c064c', fontWeight: 500 }}>
                          Selected: {formData.audience.csvFile.name}
                        </Typography>
                        )}
                      </Box>
                    </Paper>

                  <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DownloadIcon sx={{ color: '#4c064c', fontSize: 20 }} />
                  <Button
                      onClick={downloadSampleCSV}
                    sx={{
                      color: '#4c064c',
                      textTransform: 'none',
                        fontWeight: 500,
                        p: 0,
                        minWidth: 'auto',
                      '&:hover': {
                          backgroundColor: 'transparent',
                          textDecoration: 'underline',
                      },
                    }}
                  >
                      DOWNLOAD A SAMPLE CSV
                  </Button>
                </Box>
                </Box>
              )}
            </Grid>
          </Grid>
        </LocalizationProvider>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0, gap: 2, backgroundColor: '#1a1a1a' }}>
                  <Button
          onClick={handleClose} 
          variant="outlined"
                      sx={{
            borderColor: '#404040',
            color: '#ffffff',
            backgroundColor: '#2d2d2d',
                      textTransform: 'none',
            fontWeight: 600,
            px: 3,
            py: 1,
            borderRadius: '8px',
                      '&:hover': {
              borderColor: '#666666',
              backgroundColor: '#3a3a3a'
            }
          }}
        >
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={!isFormValid}
          sx={{ 
            backgroundColor: '#404040',
            color: '#666666',
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
            py: 1,
            borderRadius: '8px',
            '&:hover': {
              backgroundColor: '#4c064c',
              color: '#ffffff'
            },
            '&:disabled': {
              backgroundColor: '#404040',
              color: '#666666'
            }
          }}
        >
          Create Event
        </Button>
      </DialogActions>
    </Dialog>
  );
}