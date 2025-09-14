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
import { getBatches, getCollegeUsers, CollegeUser } from '../../services/users';
import { createEvent, EventType, AttendeeType, CreateEventRequest } from '../../services/events';

export interface Person {
  name: string;
  email: string;
  batch: string;
  userId: number;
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
  apiResponse?: any; // API response from create event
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
  const [csvParseError, setCsvParseError] = useState<string>('');
  const [parsedEmailCount, setParsedEmailCount] = useState<number>(0);
  const [availableBatches, setAvailableBatches] = useState<string[]>([]);
  const [availablePeople, setAvailablePeople] = useState<Person[]>([]);
  const [isLoadingBatches, setIsLoadingBatches] = useState(false);
  const [isLoadingPeople, setIsLoadingPeople] = useState(false);
  const [peopleSearchText, setPeopleSearchText] = useState('');
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  
  // Parse location string to extract city, state, country
  const parseLocation = (location: string): { city?: string; state?: string; country?: string } => {
    if (!location || location.trim() === '') {
      return {};
    }

    // Handle common location formats
    const parts = location.split(',').map(part => part.trim());
    
    if (parts.length === 1) {
      // Single part - could be city or country
      return { city: parts[0] };
    } else if (parts.length === 2) {
      // Two parts - city, state/country
      return { city: parts[0], state: parts[1] };
    } else if (parts.length >= 3) {
      // Three or more parts - city, state, country
      return { 
        city: parts[0], 
        state: parts[1], 
        country: parts.slice(2).join(', ') 
      };
    }
    
    return { city: location };
  };

  // Convert UI event type to API event type
  const convertEventType = (uiType: string): EventType => {
    const typeMap: { [key: string]: EventType } = {
      'Alumni Meetup': 'ALUMNI_MEETUP',
      'Career Fair': 'CAREER_FAIR',
      'Networking Event': 'NETWORKING_EVENT',
      'Workshop': 'WORKSHOP',
      'Conference': 'CONFERENCE',
      'Seminar': 'SEMINAR',
      'Social Event': 'SOCIAL_EVENT',
      'Other': 'OTHER'
    };
    return typeMap[uiType] || 'OTHER';
  };

  // Convert CollegeUser to Person format
  const convertCollegeUserToPerson = (user: CollegeUser): Person => ({
    name: `${user.firstName} ${user.lastName}`.trim(),
    email: user.emailId,
    batch: user.batch,
    userId: user.userId
  });

  // Load batches from API
  const loadBatches = async () => {
    try {
      setIsLoadingBatches(true);
      const response = await getBatches();
      setAvailableBatches(response.data.options);
    } catch (error) {
      console.error('Failed to load batches:', error);
      // Fallback to empty array on error
      setAvailableBatches([]);
    } finally {
      setIsLoadingBatches(false);
    }
  };

  // Load people from API
  const loadPeople = async (searchText: string = '') => {
    try {
      setIsLoadingPeople(true);
      const response = await getCollegeUsers(0, 50, searchText);
      const people = response.data.users.map(convertCollegeUserToPerson);
      setAvailablePeople(people);
    } catch (error) {
      console.error('Failed to load people:', error);
      // Fallback to empty array on error
      setAvailablePeople([]);
    } finally {
      setIsLoadingPeople(false);
    }
  };

  // CSV parsing function
  const parseCSV = (csvContent: string): { emails: string[], names: string[] } => {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('CSV must have at least a header row and one data row');
    }

    const header = lines[0].toLowerCase().trim();
    const emailIndex = header.includes('email') ? header.split(',').findIndex(col => col.includes('email')) : 0;
    const nameIndex = header.includes('name') ? header.split(',').findIndex(col => col.includes('name')) : 1;

    if (emailIndex === -1) {
      throw new Error('CSV must contain an "email" column');
    }

    const emails: string[] = [];
    const names: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(',').map(cell => cell.trim().replace(/"/g, ''));
      if (row.length > emailIndex && row[emailIndex]) {
        const email = row[emailIndex].trim();
        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(email)) {
          emails.push(email);
          names.push(row[nameIndex] || email.split('@')[0]);
        }
      }
    }

    if (emails.length === 0) {
      throw new Error('No valid email addresses found in CSV');
    }

    return { emails, names };
  };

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
    
    // Validate CSV upload for email_list audience type (only if audience is selected)
    if (formData.audience.type === 'email_list' && (formData.audience.selectedBatches?.length || formData.audience.selectedPeople?.length || formData.audience.emailList?.length)) {
      if (!formData.audience.csvFile) {
        errors.csvFile = 'Please upload a CSV file.';
      } else if (csvParseError) {
        errors.csvFile = csvParseError;
      } else if (parsedEmailCount === 0) {
        errors.csvFile = 'No valid email addresses found in CSV.';
      }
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

  // Load data when modal opens
  useEffect(() => {
    if (open) {
      loadBatches();
      loadPeople();
    }
  }, [open]);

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

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        setCsvParseError('');
        setParsedEmailCount(0);
        
        // Read the CSV file
        const csvContent = await file.text();
        
        // Parse the CSV to extract emails
        const { emails, names } = parseCSV(csvContent);
        
        // Update form data with parsed emails
      setFormData(prev => ({
        ...prev,
        audience: {
          ...prev.audience,
            csvFile: file,
            emailList: emails
        }
      }));
        
        setParsedEmailCount(emails.length);
        
      } catch (error) {
        console.error('CSV parsing error:', error);
        setCsvParseError(error instanceof Error ? error.message : 'Failed to parse CSV file');
        setParsedEmailCount(0);
        
        // Still store the file but clear emailList
        setFormData(prev => ({
          ...prev,
          audience: {
            ...prev.audience,
            csvFile: file,
            emailList: []
          }
        }));
      }
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = "email,name\nshubham2ban@gmail.com,John Doe\nwritetogunit@gmail.com,Jane Smith";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_audience.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      try {
        setIsCreatingEvent(true);
        
        // Parse location
        const locationData = parseLocation(formData.location);
        
        // Prepare attendee data if audience is selected
        let attendeeData: { attendeeType: AttendeeType; attendeeList: string[] } | undefined;
        
        if (formData.audience.type === 'batches' && formData.audience.selectedBatches?.length) {
          attendeeData = {
            attendeeType: 'batches',
            attendeeList: formData.audience.selectedBatches
          };
        } else if (formData.audience.type === 'people' && formData.audience.selectedPeople?.length) {
          // Convert people to user IDs
          attendeeData = {
            attendeeType: 'users',
            attendeeList: formData.audience.selectedPeople.map(person => person.userId.toString())
          };
        } else if (formData.audience.type === 'email_list' && formData.audience.emailList?.length) {
          attendeeData = {
            attendeeType: 'userEmail',
            attendeeList: formData.audience.emailList
          };
        }
        
        // Prepare create event request
        const createEventRequest: CreateEventRequest = {
          title: formData.title,
          type: convertEventType(formData.type),
          startDate: formData.startDate.toISOString(),
          endDate: formData.endDate?.toISOString(),
          city: locationData.city,
          state: locationData.state,
          country: locationData.country,
          description: formData.description,
          attendee: attendeeData
        };
        
        // Call the create event API
        const response = await createEvent(createEventRequest);
        
        // Store the API response in the form data for the parent component
        const eventDataWithApiResponse = {
          ...formData,
          apiResponse: response
        };
        
        // Call the parent onSubmit with the form data including API response
        onSubmit(eventDataWithApiResponse);
        
        // Reset form data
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
        setCsvParseError('');
        setParsedEmailCount(0);
        
      } catch (error) {
        console.error('Failed to create event:', error);
        // You could show a toast notification here
        // For now, we'll just log the error
      } finally {
        setIsCreatingEvent(false);
      }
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
    setCsvParseError('');
    setParsedEmailCount(0);
    onClose();
  };

  const isFormValid = formData.title && formData.startDate && formData.location && formData.description && 
    (!formData.endDate || formData.endDate >= formData.startDate) &&
    (formData.audience.type !== 'email_list' || !formData.audience.csvFile || (formData.audience.csvFile && parsedEmailCount > 0 && !csvParseError));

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
               <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, mt: 2 }}>
                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                   <Typography variant="h6" sx={{ color: '#ffffff', fontWeight: 600 }}>
                     Select Audience (Optional)
                   </Typography>
                   {(formData.audience.selectedBatches?.length || formData.audience.selectedPeople?.length || formData.audience.emailList?.length) && (
                     <Chip
                       label="Selected"
                       size="small"
                       sx={{
                         backgroundColor: '#4c064c',
                         color: '#ffffff',
                         fontSize: '0.7rem',
                         height: 20
                       }}
                     />
                   )}
                 </Box>
                 <Button
                   onClick={() => {
                     setFormData(prev => ({
                       ...prev,
                       audience: {
                         type: 'batches',
                         selectedBatches: [],
                         selectedPeople: [],
                         emailList: []
                       }
                     }));
                     setCsvParseError('');
                     setParsedEmailCount(0);
                   }}
                   variant="outlined"
                   size="small"
                   disabled={!formData.audience.selectedBatches?.length && !formData.audience.selectedPeople?.length && !formData.audience.emailList?.length}
                   sx={{
                     borderColor: '#404040',
                     color: '#a0a0a0',
                     textTransform: 'none',
                     fontSize: '0.75rem',
                     px: 2,
                     py: 0.5,
                     '&:hover': {
                       borderColor: '#666666',
                       backgroundColor: 'rgba(255, 255, 255, 0.05)'
                     },
                     '&:disabled': {
                       borderColor: '#2d2d2d',
                       color: '#666666'
                     }
                   }}
                 >
                   Clear Selection
                 </Button>
               </Box>
            
            <Typography variant="body2" sx={{ color: '#a0a0a0', mb: 2, fontSize: '0.875rem' }}>
              You can create an event without selecting an audience, or choose to target specific batches, people, or upload a custom email list.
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
                     loading={isLoadingBatches}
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
                         InputProps={{
                           ...params.InputProps,
                           endAdornment: (
                             <>
                               {isLoadingBatches ? <Typography>Loading...</Typography> : null}
                               {params.InputProps.endAdornment}
                             </>
                           ),
                         }}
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
                     onInputChange={(_, newValue) => {
                       setPeopleSearchText(newValue);
                       if (newValue.length > 2) {
                         loadPeople(newValue);
                       }
                     }}
                    getOptionLabel={(option) => option.name}
                    isOptionEqualToValue={(option, value) => option.email === value.email}
                     loading={isLoadingPeople}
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
                         InputProps={{
                           ...params.InputProps,
                           endAdornment: (
                             <>
                               {isLoadingPeople ? <Typography>Loading...</Typography> : null}
                               {params.InputProps.endAdornment}
                             </>
                           ),
                         }}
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
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="body2" sx={{ color: '#4c064c', fontWeight: 500, mb: 1 }}>
                          Selected: {formData.audience.csvFile.name}
                          </Typography>
                          {parsedEmailCount > 0 && (
                            <Typography variant="body2" sx={{ color: '#4caf50', fontWeight: 500 }}>
                              ✓ {parsedEmailCount} email addresses parsed successfully
                            </Typography>
                          )}
                          {csvParseError && (
                            <Typography variant="body2" sx={{ color: '#ff6b6b', fontWeight: 500, mt: 1 }}>
                              ✗ {csvParseError}
                        </Typography>
                          )}
                        </Box>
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
                
                {/* CSV Validation Error */}
                {validationErrors.csvFile && (
                  <Typography variant="body2" sx={{ color: '#ff6b6b', mt: 1, fontSize: '0.875rem' }}>
                    {validationErrors.csvFile}
                  </Typography>
                )}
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
           disabled={!isFormValid || isCreatingEvent}
           sx={{ 
             backgroundColor: isCreatingEvent ? '#4c064c' : '#404040',
             color: isCreatingEvent ? '#ffffff' : '#666666',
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
           {isCreatingEvent ? 'Creating Event...' : 'Create Event'}
         </Button>
      </DialogActions>
    </Dialog>
  );
}