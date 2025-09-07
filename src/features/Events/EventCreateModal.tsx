'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  SelectChangeEvent,
  Checkbox,
  ListItemText,
  Typography,
  Divider,
  FormControlLabel,
  IconButton,
  Autocomplete,
  Avatar,
  Paper,
  RadioGroup,
  Radio,
  Alert,
} from '@mui/material';
import { 
  Add as AddIcon, 
  Delete as DeleteIcon, 
  Person as PersonIcon,
  CloudUpload as CloudUploadIcon,
  Download as DownloadIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

interface EventCreateModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (eventData: EventData) => void;
  editingEvent?: Event | null;
}

interface Event {
  id: string;
  title: string;
  date: Date;
  endDate?: Date;
  description?: string;
  location?: string;
  type?: string;
  createdBy?: string;
}

export interface EventData {
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location: string;
  type: string;
  customType?: string;
  eligibleBatches: string[];
  customUsers: string[];
  useCustomUsers: boolean;
  audienceType: 'batches' | 'people' | 'custom';
  selectedPeople: Person[];
}

interface Batch {
  id: string;
  name: string;
  year: number;
}

interface Person {
  id: string;
  name: string;
  email: string;
  batch: string;
  avatar?: string;
}

const eventTypes = [
  'Alumni Meetup',
  'Career Fair',
  'Workshop',
  'Seminar',
  'Networking Event',
  'Reunion',
  'Other'
];

// Mock data for batches - in real app, this would come from an API
const mockBatches: Batch[] = [
  { id: '1', name: 'Y-08 Batch', year: 2008 },
  { id: '2', name: 'Y-09 Batch', year: 2009 },
  { id: '3', name: 'Y-10 Batch', year: 2010 },
  { id: '4', name: 'Y-11 Batch', year: 2011 },
  { id: '5', name: 'Y-12 Batch', year: 2012 },
  { id: '6', name: 'Y-13 Batch', year: 2013 },
  { id: '7', name: 'Y-14 Batch', year: 2014 },
  { id: '8', name: 'Y-15 Batch', year: 2015 },
  { id: '9', name: 'Y-16 Batch', year: 2016 },
  { id: '10', name: 'Y-17 Batch', year: 2017 },
  { id: '11', name: 'Y-18 Batch', year: 2018 },
  { id: '12', name: 'Y-19 Batch', year: 2019 },
  { id: '13', name: 'Y-20 Batch', year: 2020 },
  { id: '14', name: 'Y-21 Batch', year: 2021 },
  { id: '15', name: 'Y-22 Batch', year: 2022 },
  { id: '16', name: 'Y-23 Batch', year: 2023 },
  { id: '17', name: 'Y-24 Batch', year: 2024 },
];

// Mock data for people - in real app, this would come from an API
const mockPeople: Person[] = [
  { id: '1', name: 'John Doe', email: 'john.doe@alumsphere.com', batch: 'Y-20 Batch', avatar: '' },
  { id: '2', name: 'Jane Smith', email: 'jane.smith@alumsphere.com', batch: 'Y-19 Batch', avatar: '' },
  { id: '3', name: 'Alice Johnson', email: 'alice.johnson@alumsphere.com', batch: 'Y-21 Batch', avatar: '' },
  { id: '4', name: 'Bob Wilson', email: 'bob.wilson@alumsphere.com', batch: 'Y-18 Batch', avatar: '' },
  { id: '5', name: 'Charlie Brown', email: 'charlie.brown@alumsphere.com', batch: 'Y-22 Batch', avatar: '' },
  { id: '6', name: 'Diana Prince', email: 'diana.prince@alumsphere.com', batch: 'Y-20 Batch', avatar: '' },
  { id: '7', name: 'Eve Wilson', email: 'eve.wilson@alumsphere.com', batch: 'Y-19 Batch', avatar: '' },
  { id: '8', name: 'Frank Miller', email: 'frank.miller@alumsphere.com', batch: 'Y-23 Batch', avatar: '' },
  { id: '9', name: 'Grace Lee', email: 'grace.lee@alumsphere.com', batch: 'Y-21 Batch', avatar: '' },
  { id: '10', name: 'Henry Davis', email: 'henry.davis@alumsphere.com', batch: 'Y-18 Batch', avatar: '' },
];

const EventCreateModal: React.FC<EventCreateModalProps> = ({ open, onClose, onSubmit, editingEvent }) => {
  const [formData, setFormData] = useState<EventData>({
    title: '',
    description: '',
    startDate: new Date(),
    endDate: new Date(new Date().getTime() + 60 * 60 * 1000), // 1 hour from now
    location: '',
    type: '',
    customType: '',
    eligibleBatches: [],
    customUsers: [],
    useCustomUsers: false,
    audienceType: 'batches',
    selectedPeople: [],
  });

  const [tempSelectedBatches, setTempSelectedBatches] = useState<string[]>([]);
  const [batchSelectionOpen, setBatchSelectionOpen] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvError, setCsvError] = useState<string>('');

  // Effect to populate form data when editing
  useEffect(() => {
    if (editingEvent && open) {
      setFormData({
        title: editingEvent.title,
        description: editingEvent.description || '',
        startDate: editingEvent.date,
        endDate: editingEvent.endDate || new Date(editingEvent.date.getTime() + 60 * 60 * 1000),
        location: editingEvent.location || '',
        type: editingEvent.type || '',
        customType: '',
        eligibleBatches: [], // Would need to be populated from backend in real app
        customUsers: [],
        useCustomUsers: false,
        audienceType: 'batches',
        selectedPeople: [],
      });
      setCsvFile(null);
      setCsvError('');
    } else if (!editingEvent && open) {
      // Reset form when creating new event
      setFormData({
        title: '',
        description: '',
        startDate: new Date(),
        endDate: new Date(new Date().getTime() + 60 * 60 * 1000),
        location: '',
        type: '',
        customType: '',
        eligibleBatches: [],
        customUsers: [],
        useCustomUsers: false,
        audienceType: 'batches',
        selectedPeople: [],
      });
      setCsvFile(null);
      setCsvError('');
    }
  }, [editingEvent, open]);

  const handleInputChange = (field: keyof EventData, value: any) => {
    setFormData(prev => {
      const updated = {
        ...prev,
        [field]: value
      };
      
      // If start date is changed, update end date to be at least 1 hour later
      if (field === 'startDate' && value) {
        const newStartDate = new Date(value);
        const newEndDate = new Date(newStartDate.getTime() + 60 * 60 * 1000); // 1 hour later
        if (newEndDate <= updated.endDate) {
          updated.endDate = newEndDate;
        }
      }
      
      return updated;
    });
  };

  const handleSelectAllBatches = (checked: boolean) => {
    if (checked) {
      setTempSelectedBatches(mockBatches.map(batch => batch.id));
    } else {
      setTempSelectedBatches([]);
    }
  };

  const handleBatchSelectionChange = (batchId: string) => {
    setTempSelectedBatches(prev => {
      if (prev.includes(batchId)) {
        return prev.filter(id => id !== batchId);
      } else {
        return [...prev, batchId];
      }
    });
  };

  const handleSaveBatchSelection = () => {
    handleInputChange('eligibleBatches', tempSelectedBatches);
    setBatchSelectionOpen(false);
  };

  const handleCancelBatchSelection = () => {
    setTempSelectedBatches(formData.eligibleBatches);
    setBatchSelectionOpen(false);
  };

  const openBatchSelection = () => {
    setTempSelectedBatches(formData.eligibleBatches);
    setBatchSelectionOpen(true);
  };



  const handlePeopleSelectionChange = (event: any, newValue: Person[]) => {
    handleInputChange('selectedPeople', newValue);
  };

  const handleAudienceTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const audienceType = event.target.value as 'batches' | 'people' | 'custom';
    handleInputChange('audienceType', audienceType);
    
    // Clear other selections when switching audience type
    if (audienceType === 'batches') {
      handleInputChange('selectedPeople', []);
      handleInputChange('customUsers', []);
      handleInputChange('useCustomUsers', false);
      setCsvFile(null);
      setCsvError('');
    } else if (audienceType === 'people') {
      handleInputChange('eligibleBatches', []);
      handleInputChange('customUsers', []);
      handleInputChange('useCustomUsers', false);
      setCsvFile(null);
      setCsvError('');
    } else if (audienceType === 'custom') {
      handleInputChange('eligibleBatches', []);
      handleInputChange('selectedPeople', []);
      handleInputChange('useCustomUsers', true);
    }
  };

  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setCsvError('');
    
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setCsvError('Please upload a valid CSV file');
      return;
    }

    setCsvFile(file);
    
    // Parse CSV file
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csvText = e.target?.result as string;
        const lines = csvText.split('\n').filter(line => line.trim());
        const emails: string[] = [];
        
        lines.forEach((line, index) => {
          // Skip header row if it contains 'email'
          if (index === 0 && line.toLowerCase().includes('email')) return;
          
          const columns = line.split(',').map(col => col.trim().replace(/"/g, ''));
          // Find email in any column
          const email = columns.find(col => col.includes('@'));
          if (email && isValidEmail(email)) {
            emails.push(email);
          }
        });
        
        if (emails.length === 0) {
          setCsvError('No valid email addresses found in the CSV file');
          setCsvFile(null);
          return;
        }
        
        handleInputChange('customUsers', emails);
        setCsvError('');
      } catch (error) {
        setCsvError('Error parsing CSV file. Please check the format.');
        setCsvFile(null);
      }
    };
    
    reader.readAsText(file);
  };

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleRemoveCsv = () => {
    setCsvFile(null);
    setCsvError('');
    handleInputChange('customUsers', []);
  };

  const downloadSampleCsv = () => {
    const sampleData = [
      ['Email'],
      ['john.doe@example.com'],
      ['jane.smith@example.com'],
      ['alice.johnson@example.com'],
      ['bob.wilson@example.com']
    ];
    
    const csvContent = sampleData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample_emails.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleSubmit = () => {
    // Validate required fields
    if (!formData.title || !formData.description || !formData.location || !formData.type) {
      alert('Please fill in all required fields');
      return;
    }

    // Past date and time validation
    const now = new Date();
    const eventDate = new Date(formData.startDate);
    
    if (eventDate <= now) {
      alert('Cannot create events for past dates and times. Please select a future date and time.');
      return;
    }

    if (formData.type === 'Other' && !formData.customType) {
      alert('Please specify the custom event type');
      return;
    }

    if (formData.audienceType === 'batches' && formData.eligibleBatches.length === 0) {
      alert('Please select at least one eligible batch');
      return;
    }

    if (formData.audienceType === 'people' && formData.selectedPeople.length === 0) {
      alert('Please select at least one person');
      return;
    }

    if (formData.audienceType === 'custom' && formData.customUsers.filter(email => email.trim()).length === 0) {
      alert('Please add at least one custom user email');
      return;
    }

    // Validate that end date is greater than start date
    if (formData.endDate <= formData.startDate) {
      alert('End date must be greater than start date');
      return;
    }

    onSubmit(formData);
    onClose();
    // Form will be reset via useEffect when modal closes
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ 
        backgroundColor: '#4c064c', 
        color: 'white',
        fontWeight: 'bold',
        fontSize: '1.25rem'
      }}>
        {editingEvent ? 'Edit Event' : 'Create New Event'}
      </DialogTitle>
      <DialogContent sx={{ pt: 3, backgroundColor: '#faf6fa' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
          <TextField
            label="Event Title"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            fullWidth
            required
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#4c064c',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4c064c',
                },
              },
            }}
          />
          
          <TextField
            label="Description"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            fullWidth
            multiline
            rows={4}
            required
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#4c064c',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4c064c',
                },
              },
            }}
          />

          <Box sx={{ display: 'flex', gap: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DateTimePicker
                label="Start Date & Time"
                value={formData.startDate}
                onChange={(newValue) => handleInputChange('startDate', newValue)}
                minDate={new Date()}
                sx={{ flex: 1 }}
                slotProps={{
                  textField: {
                    helperText: "Event start date and time (future dates only)",
                    sx: {
                      '& .MuiOutlinedInput-root': {
                        '&:hover fieldset': {
                          borderColor: '#4c064c',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#4c064c',
                        },
                      },
                    }
                  }
                }}
              />
              <DateTimePicker
                label="End Date & Time"
                value={formData.endDate}
                onChange={(newValue) => handleInputChange('endDate', newValue)}
                minDate={formData.startDate > new Date() ? formData.startDate : new Date()}
                sx={{ flex: 1 }}
                slotProps={{
                  textField: {
                    helperText: "Must be after start date",
                    error: formData.endDate <= formData.startDate,
                    sx: {
                      '& .MuiOutlinedInput-root': {
                        '&:hover fieldset': {
                          borderColor: formData.endDate <= formData.startDate ? '#d32f2f' : '#4c064c',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: formData.endDate <= formData.startDate ? '#d32f2f' : '#4c064c',
                        },
                      },
                    }
                  }
                }}
              />
            </LocalizationProvider>
          </Box>

          <TextField
            label="Location"
            value={formData.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
            fullWidth
            required
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#4c064c',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4c064c',
                },
              },
            }}
          />

          <FormControl fullWidth required>
            <InputLabel>Event Type</InputLabel>
            <Select
              value={formData.type}
              label="Event Type"
              onChange={(e: SelectChangeEvent) => handleInputChange('type', e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: '#4c064c',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#4c064c',
                  },
                },
              }}
            >
              {eventTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {formData.type === 'Other' && (
            <TextField
              label="Custom Event Type"
              value={formData.customType}
              onChange={(e) => handleInputChange('customType', e.target.value)}
              fullWidth
              required
              helperText="Please specify the custom event type"
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: '#4c064c',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#4c064c',
                  },
                },
              }}
            />
          )}

          {/* Audience Selection */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: '#4c064c' }}>
              Select Audience
            </Typography>
            
            <FormControl component="fieldset" sx={{ mb: 3 }}>
              <RadioGroup
                value={formData.audienceType}
                onChange={handleAudienceTypeChange}
                sx={{ gap: 1 }}
              >
                <FormControlLabel
                  value="batches"
                  control={<Radio sx={{ color: '#4c064c', '&.Mui-checked': { color: '#4c064c' } }} />}
                  label="Send to specific batches"
                />
                <FormControlLabel
                  value="people"
                  control={<Radio sx={{ color: '#4c064c', '&.Mui-checked': { color: '#4c064c' } }} />}
                  label="Send to specific people"
                />
                <FormControlLabel
                  value="custom"
                  control={<Radio sx={{ color: '#4c064c', '&.Mui-checked': { color: '#4c064c' } }} />}
                  label="Send to custom email list"
                />
              </RadioGroup>
            </FormControl>

            {formData.audienceType === 'batches' && (
              // Batch Selection Section
              <Box>
                <Button
                  variant="outlined"
                  onClick={openBatchSelection}
                  fullWidth
                  sx={{
                    borderColor: '#4c064c',
                    color: '#4c064c',
                    '&:hover': { borderColor: '#6a0d6a', backgroundColor: '#f3e6f7' },
                    justifyContent: 'flex-start',
                    py: 1.5,
                  }}
                >
                  {formData.eligibleBatches.length === 0 
                    ? 'Select Eligible Batches' 
                    : `${formData.eligibleBatches.length} batch(es) selected`
                  }
                </Button>
                
                {formData.eligibleBatches.length > 0 && (
                  <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {formData.eligibleBatches.map((value) => {
                      const batch = mockBatches.find(b => b.id === value);
                      return (
                        <Chip key={value} label={batch?.name || value} size="small" />
                      );
                    })}
                  </Box>
                )}

                {/* Batch Selection Dialog */}
                <Dialog
                  open={batchSelectionOpen}
                  onClose={handleCancelBatchSelection}
                  maxWidth="sm"
                  fullWidth
                >
                  <DialogTitle sx={{ backgroundColor: '#4c064c', color: 'white' }}>
                    Select Eligible Batches
                  </DialogTitle>
                  <DialogContent sx={{ pt: 2 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={tempSelectedBatches.length === mockBatches.length}
                          indeterminate={tempSelectedBatches.length > 0 && tempSelectedBatches.length < mockBatches.length}
                          onChange={(e) => handleSelectAllBatches(e.target.checked)}
                          sx={{ color: '#4c064c', '&.Mui-checked': { color: '#4c064c' } }}
                        />
                      }
                      label="Select All Batches"
                      sx={{ mb: 1, fontWeight: 'bold' }}
                    />
                    <Divider sx={{ mb: 2 }} />
                    
                    <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                      {mockBatches.map((batch) => (
                        <FormControlLabel
                          key={batch.id}
                          control={
                            <Checkbox
                              checked={tempSelectedBatches.includes(batch.id)}
                              onChange={() => handleBatchSelectionChange(batch.id)}
                              sx={{ color: '#4c064c', '&.Mui-checked': { color: '#4c064c' } }}
                            />
                          }
                          label={batch.name}
                          sx={{ display: 'block', mb: 0.5 }}
                        />
                      ))}
                    </Box>
                  </DialogContent>
                  <DialogActions>
                    <Button onClick={handleCancelBatchSelection} sx={{ color: '#666' }}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleSaveBatchSelection} 
                      variant="contained"
                      sx={{ backgroundColor: '#4c064c', '&:hover': { backgroundColor: '#6a0d6a' } }}
                    >
                      Save Selection
                    </Button>
                  </DialogActions>
                </Dialog>
              </Box>
            )}

            {formData.audienceType === 'people' && (
              // People Selection Section
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                  Select People
                </Typography>
                
                <Autocomplete
                  multiple
                  options={mockPeople}
                  value={formData.selectedPeople}
                  onChange={handlePeopleSelectionChange}
                  getOptionLabel={(option) => option.name}
                  renderOption={(props, option) => (
                    <Box component="li" {...props} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: '#4c064c', fontSize: '0.875rem' }}>
                        {option.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {option.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#666', fontSize: '0.75rem' }}>
                          {option.batch} • {option.email}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => {
                      const { key, ...chipProps } = getTagProps({ index });
                      return (
                        <Chip
                          key={option.id}
                          label={option.name}
                          {...chipProps}
                          size="small"
                          sx={{
                            backgroundColor: '#e6c6f7',
                            color: '#4c064c',
                            '& .MuiChip-deleteIcon': {
                              color: '#4c064c',
                            },
                          }}
                        />
                      );
                    })
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Search and select people..."
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          '&:hover fieldset': { borderColor: '#4c064c' },
                          '&.Mui-focused fieldset': { borderColor: '#4c064c' },
                        },
                      }}
                    />
                  )}
                  PaperComponent={(props) => (
                    <Paper {...props} sx={{ boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  )}
                />
                
                {formData.selectedPeople.length > 0 && (
                  <Typography variant="body2" sx={{ mt: 1, color: '#666' }}>
                    {formData.selectedPeople.length} {formData.selectedPeople.length === 1 ? 'person' : 'people'} selected
                  </Typography>
                )}
              </Box>
            )}

            {formData.audienceType === 'custom' && (
              // CSV Upload Section
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 3 }}>
                  Bulk Email Upload
                </Typography>
                
                {/* CSV Upload Area */}
                <Box sx={{ mb: 3 }}>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleCsvUpload}
                    style={{ display: 'none' }}
                    id="csv-upload-input"
                  />
                  <label htmlFor="csv-upload-input">
                    <Paper
                      sx={{
                        border: '2px dashed #ccc',
                        borderRadius: 2,
                        p: 4,
                        textAlign: 'center',
                        cursor: 'pointer',
                        backgroundColor: '#fafafa',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          borderColor: '#4c064c',
                          backgroundColor: '#f3e6f7',
                        },
                        ...(csvFile && {
                          borderColor: '#4caf50',
                          backgroundColor: '#e8f5e8',
                        }),
                      }}
                    >
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                        <Box
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 1,
                            backgroundColor: csvFile ? '#4caf50' : '#6c757d',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                          }}
                        >
                          {csvFile ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography sx={{ fontSize: '2rem', fontWeight: 'bold' }}>✓</Typography>
                            </Box>
                          ) : (
                            <AddIcon sx={{ fontSize: '2rem' }} />
                          )}
                        </Box>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 'bold',
                            color: csvFile ? '#4caf50' : '#6c757d',
                            letterSpacing: '0.1em',
                            fontSize: '1.2rem',
                          }}
                        >
                          {csvFile ? `UPLOADED: ${csvFile.name}` : 'UPLOAD A SINGLE BULK CSV'}
                        </Typography>
                        {csvFile && (
                          <IconButton
                            onClick={(e) => {
                              e.preventDefault();
                              handleRemoveCsv();
                            }}
                            sx={{
                              color: '#666',
                              '&:hover': { color: '#d32f2f', backgroundColor: '#ffebee' },
                            }}
                          >
                            <CloseIcon />
                          </IconButton>
                        )}
                      </Box>
                    </Paper>
                  </label>
                </Box>

                {/* Download Sample CSV */}
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <Button
                    onClick={downloadSampleCsv}
                    startIcon={<DownloadIcon />}
                    sx={{
                      color: '#4c064c',
                      textTransform: 'none',
                      fontSize: '1rem',
                      fontWeight: 'bold',
                      letterSpacing: '0.05em',
                      '&:hover': {
                        backgroundColor: '#f3e6f7',
                      },
                    }}
                  >
                    DOWNLOAD A SAMPLE CSV [-]
                  </Button>
                </Box>

                {/* Error Display */}
                {csvError && (
                  <Alert severity="error" sx={{ mb: 3 }}>
                    {csvError}
                  </Alert>
                )}

                {/* Uploaded Emails Display */}
                {formData.customUsers.length > 0 && (
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 2, color: '#4c064c' }}>
                      Uploaded Emails ({formData.customUsers.length}):
                    </Typography>
                    <Box
                      sx={{
                        maxHeight: 200,
                        overflow: 'auto',
                        border: '1px solid #e0e0e0',
                        borderRadius: 1,
                        p: 2,
                        backgroundColor: '#fafafa',
                      }}
                    >
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {formData.customUsers.map((email, index) => (
                          <Chip
                            key={index}
                            label={email}
                            size="small"
                            sx={{
                              backgroundColor: '#e6c6f7',
                              color: '#4c064c',
                              fontSize: '0.75rem',
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 3, backgroundColor: '#faf6fa' }}>
        <Button onClick={onClose} variant="outlined" sx={{ borderColor: '#4c064c', color: '#4c064c' }}>
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          sx={{ 
            backgroundColor: '#4c064c',
            '&:hover': { backgroundColor: '#6a0d6a' },
            textTransform: 'none',
            fontWeight: 'bold',
            px: 3,
          }}
        >
          {editingEvent ? 'Update Event' : 'Post Event'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EventCreateModal; 