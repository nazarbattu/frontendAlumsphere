'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Box,
  Typography,
  Button,
  Chip,
  IconButton,
  styled,
  Snackbar,
  Alert,
  Divider,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  TextField,
  FormControl,
  InputLabel,
  Select,
  Autocomplete,
  Avatar,
} from '@mui/material';
import {
  Close as CloseIcon,
  CalendarToday as CalendarIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  Event as EventIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Report as ReportIcon,
  Link as LinkIcon,
  Send as SendIcon,
} from '@mui/icons-material';

interface EventDetailModalProps {
  open: boolean;
  onClose: () => void;
  event: Event | null;
  onRsvpUpdate: (eventId: string, rsvpStatus: 'attending' | 'not_attending' | null) => void;
  currentUser?: string;
  onEdit?: (event: Event) => void;
  onDelete?: (eventId: string) => void;
  isPastEvent?: boolean;
}

interface Event {
  id: string;
  title: string;
  date: Date;
  endDate?: Date;
  icon?: React.ReactElement;
  description?: string;
  location?: string;
  type?: string;
  hostedBy?: string;
  rsvp?: 'attending' | 'not_attending' | null;
  createdBy?: string;
}

interface Person {
  id: string;
  name: string;
  email: string;
  batch: string;
  avatar?: string;
}

const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    backgroundColor: '#ffffff',
    color: '#333333',
    borderRadius: 16,
    maxWidth: 650,
    width: '100%',
    margin: 16,
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
    border: '1px solid #e0e0e0',
  },
}));

const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: 0,
  '&::-webkit-scrollbar': {
    width: '8px',
  },
  '&::-webkit-scrollbar-track': {
    background: '#f5f5f5',
    borderRadius: '4px',
  },
  '&::-webkit-scrollbar-thumb': {
    background: '#c1c1c1',
    borderRadius: '4px',
  },
  '&::-webkit-scrollbar-thumb:hover': {
    background: '#a8a8a8',
  },
}));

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
];

const issueTypes = [
  'Spam or misleading content',
  'Hate speech or discrimination',
  'Threats or violence',
  'Sexual content or nudity',
  'Copyright Infringement',
  "Doesn't belong on platform",
  'Something else'
];

const EventDetailModal: React.FC<EventDetailModalProps> = ({ 
  open, 
  onClose, 
  event, 
  onRsvpUpdate, 
  currentUser, 
  onEdit, 
  onDelete,
  isPastEvent = false
}) => {
  const [attendeeCount, setAttendeeCount] = useState(241); // Mock attendee count
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'success' });

  // Three dots menu state
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  
  // Report modal state
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportIssueType, setReportIssueType] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  
  // Send DM modal state
  const [dmModalOpen, setDmModalOpen] = useState(false);
  const [selectedPeople, setSelectedPeople] = useState<Person[]>([]);
  const [dmMessage, setDmMessage] = useState('');

  if (!event) return null;

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const handleWithdrawRSVP = () => {
    if (!event) return;
    
    if (event.rsvp === 'attending') {
      onRsvpUpdate(event.id, 'not_attending');
      setAttendeeCount(prev => Math.max(0, prev - 1)); // Decrease attendee count
      setSnackbar({
        open: true,
        message: 'RSVP withdrawn successfully. You will no longer receive event updates.',
        severity: 'info'
      });
    } else {
      onRsvpUpdate(event.id, 'attending');
      setAttendeeCount(prev => prev + 1); // Increase attendee count
      setSnackbar({
        open: true,
        message: 'RSVP confirmed! You will receive event updates and reminders.',
        severity: 'success'
      });
    }
  };

  const handleAddToCalendar = () => {
    // Create calendar event data
    const eventData = {
      title: event.title,
      description: event.description || '',
      location: event.location || '',
      startTime: event.date.toISOString(),
      endTime: event.endDate ? event.endDate.toISOString() : new Date(event.date.getTime() + 60 * 60 * 1000).toISOString(), // 1 hour default
    };

    // Format dates for URL parameters
    const formatDateForURL = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    // Create Google Calendar URL
    const googleCalendarUrl = new URL('https://calendar.google.com/calendar/render');
    googleCalendarUrl.searchParams.set('action', 'TEMPLATE');
    googleCalendarUrl.searchParams.set('text', event.title);
    googleCalendarUrl.searchParams.set('dates', `${formatDateForURL(event.date)}/${formatDateForURL(event.endDate || new Date(event.date.getTime() + 60 * 60 * 1000))}`);
    googleCalendarUrl.searchParams.set('details', event.description || '');
    googleCalendarUrl.searchParams.set('location', event.location || '');
    googleCalendarUrl.searchParams.set('sf', 'true');
    googleCalendarUrl.searchParams.set('output', 'xml');

    // Create Outlook Calendar URL
    const outlookCalendarUrl = new URL('https://outlook.live.com/calendar/0/deeplink/compose');
    outlookCalendarUrl.searchParams.set('subject', event.title);
    outlookCalendarUrl.searchParams.set('startdt', event.date.toISOString());
    outlookCalendarUrl.searchParams.set('enddt', (event.endDate || new Date(event.date.getTime() + 60 * 60 * 1000)).toISOString());
    outlookCalendarUrl.searchParams.set('body', event.description || '');
    outlookCalendarUrl.searchParams.set('location', event.location || '');

    // Create Apple Calendar URL (data URL)
    const appleCalendarData = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//AlumSphere//Event//EN',
      'BEGIN:VEVENT',
      `UID:${event.id}@alumsphere.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART:${event.date.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTEND:${event.endDate ? event.endDate.toISOString().replace(/[-:]/g, '').split('.')[0] : new Date(event.date.getTime() + 60 * 60 * 1000).toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description || ''}`,
      `LOCATION:${event.location || ''}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    // Detect user's preferred calendar service or default to Google
    const userAgent = navigator.userAgent.toLowerCase();
    let calendarUrl = googleCalendarUrl.toString(); // Default to Google Calendar

    if (userAgent.includes('outlook') || userAgent.includes('microsoft')) {
      calendarUrl = outlookCalendarUrl.toString();
    } else if (userAgent.includes('mac') || userAgent.includes('iphone') || userAgent.includes('ipad')) {
      // For Apple devices, we'll still use Google Calendar as it's more reliable
      calendarUrl = googleCalendarUrl.toString();
    }

    // Open calendar in a new tab
    window.open(calendarUrl, '_blank');

    setSnackbar({
      open: true,
      message: 'Opening your calendar to add this event...',
      severity: 'success'
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const handleEditClick = () => {
    if (event && onEdit) {
      onEdit(event);
      onClose(); // Close detail modal when opening edit modal
    }
  };

  const handleDeleteClick = () => {
    if (event && onDelete) {
      onDelete(event.id);
      // Modal will be closed by parent component after deletion
    }
  };

  // Check if current user can edit/delete this event (only for non-past events)
  const canEditDelete = currentUser && event?.createdBy === currentUser && !isPastEvent;
  
  // Check if current user can see more options menu (for events they didn't create and non-past events)
  const canShowMoreOptions = currentUser && event?.createdBy !== currentUser && !isPastEvent;

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleReportEvent = () => {
    setReportModalOpen(true);
    handleMenuClose();
  };

  const handleCopyLink = () => {
    const eventUrl = `${window.location.origin}/events/${event?.id}`;
    navigator.clipboard.writeText(eventUrl).then(() => {
      setSnackbar({
        open: true,
        message: 'Event link copied to clipboard!',
        severity: 'success'
      });
    }).catch(() => {
      setSnackbar({
        open: true,
        message: 'Failed to copy link',
        severity: 'error'
      });
    });
    handleMenuClose();
  };

  const handleSendAsDM = () => {
    setDmModalOpen(true);
    handleMenuClose();
  };

  const handleSubmitReport = () => {
    if (!reportIssueType || !reportDescription.trim()) {
      setSnackbar({
        open: true,
        message: 'Please fill in all required fields',
        severity: 'error'
      });
      return;
    }

    // Here you would typically send the report to your backend
    console.log('Report submitted:', {
      eventId: event?.id,
      issueType: reportIssueType,
      description: reportDescription
    });

    setSnackbar({
      open: true,
      message: 'Report submitted successfully. We will review it shortly.',
      severity: 'success'
    });

    setReportModalOpen(false);
    setReportIssueType('');
    setReportDescription('');
  };

  const handleSendDM = () => {
    if (selectedPeople.length === 0 || !dmMessage.trim()) {
      setSnackbar({
        open: true,
        message: 'Please select recipients and enter a message',
        severity: 'error'
      });
      return;
    }

    // Here you would typically send the DM through your backend
    console.log('DM sent:', {
      eventId: event?.id,
      recipients: selectedPeople.map(p => p.id),
      message: dmMessage
    });

    setSnackbar({
      open: true,
      message: `Event sent to ${selectedPeople.length} ${selectedPeople.length === 1 ? 'person' : 'people'}!`,
      severity: 'success'
    });

    setDmModalOpen(false);
    setSelectedPeople([]);
    setDmMessage('');
  };

  return (
    <>
      <StyledDialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <StyledDialogContent>
          {/* Header */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            p: 3,
            borderBottom: '1px solid #e0e0e0',
            backgroundColor: '#faf6fa',
            borderRadius: '16px 16px 0 0',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                width: 48,
                height: 48,
                borderRadius: '12px',
                backgroundColor: '#4c064c',
                color: 'white',
              }}>
                <EventIcon sx={{ fontSize: 24 }} />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#4c064c', mb: 0.5 }}>
                  {event.title}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip 
                    label={event.type || 'Event'} 
                    size="small" 
                    sx={{ 
                      backgroundColor: '#e6c6f7', 
                      color: '#4c064c',
                      fontWeight: 'bold',
                      fontSize: '0.75rem',
                    }} 
                  />
                  <Chip 
                    label={`${attendeeCount} attending`} 
                    size="small" 
                    sx={{ 
                      backgroundColor: '#e8f5e8', 
                      color: '#2e7d32',
                      fontWeight: 'bold',
                      fontSize: '0.75rem',
                    }} 
                  />
                </Box>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {canEditDelete && (
                <>
                  <IconButton 
                    onClick={handleEditClick}
                    sx={{ 
                      color: '#666',
                      '&:hover': { 
                        backgroundColor: '#f0f0f0',
                        color: '#4c064c',
                      }
                    }}
                    title="Edit Event"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton 
                    onClick={handleDeleteClick}
                    sx={{ 
                      color: '#666',
                      '&:hover': { 
                        backgroundColor: '#ffebee',
                        color: '#d32f2f',
                      }
                    }}
                    title="Delete Event"
                  >
                    <DeleteIcon />
                  </IconButton>
                </>
              )}
              {canShowMoreOptions && (
                <IconButton 
                  onClick={handleMenuOpen}
                  sx={{ 
                    color: '#666',
                    '&:hover': { 
                      backgroundColor: '#f0f0f0',
                      color: '#4c064c',
                    }
                  }}
                  title="More options"
                >
                  <MoreVertIcon />
                </IconButton>
              )}
              <IconButton 
                onClick={onClose} 
                sx={{ 
                  color: '#666',
                  '&:hover': { 
                    backgroundColor: '#f0f0f0',
                    color: '#4c064c',
                  }
                }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {/* Event Details */}
          <Box sx={{ p: 3 }}>
            {/* Date and Time */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: '8px',
                  backgroundColor: '#f3e6f7',
                  color: '#4c064c',
                }}>
                  <TimeIcon />
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                    Date & Time
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: '#333' }}>
                    {formatDate(event.date)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666' }}>
                    {formatTime(event.date)}
                    {event.endDate && (
                      <> - {formatTime(event.endDate)}</>
                    )}
                  </Typography>
                </Box>
              </Box>

              {/* Location */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: '8px',
                  backgroundColor: '#f3e6f7',
                  color: '#4c064c',
                }}>
                  <LocationIcon />
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                    Location
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: '#333' }}>
                    {event.location || 'Isabella Hotel, Bellandur, Bengaluru, Karnataka, India'}
                  </Typography>
                </Box>
              </Box>

              {/* Host */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: '8px',
                  backgroundColor: '#f3e6f7',
                  color: '#4c064c',
                }}>
                  <PersonIcon />
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                    Hosted by
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: '#333' }}>
                    {event.hostedBy || 'Alumni Association'}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Description */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#4c064c', mb: 2 }}>
                About this event
              </Typography>
              <Box sx={{ 
                backgroundColor: '#faf6fa',
                borderRadius: 2,
                p: 2,
                border: '1px solid #e6c6f7',
              }}>
                <Typography variant="body2" sx={{ lineHeight: 1.6, color: '#555' }}>
                  {event.description || 'Oportet uti solum de actibus prosequtionem et fugam, haec leniter et blandus et reservato. Quae tibi placent quicunq prosunt aut diligebat multum, quod memor sis ad communia sunt ab initio minima. Quod si, exempli gratia, cupidum rerum in propria sunt ceramic calicem, admonere te solum Ceramic, quod sit generalis poculis, in cuius es tu cupidum. Deinde, si erumpit, non turbarentur.'}
                </Typography>
              </Box>
            </Box>

            {/* Action Buttons - Only show for non-past events */}
            {!isPastEvent && (
              <Box sx={{ 
                display: 'flex', 
                gap: 2, 
                justifyContent: 'center',
                pt: 2,
              }}>
                <Button
                  variant={event.rsvp === 'attending' ? 'outlined' : 'contained'}
                  onClick={handleWithdrawRSVP}
                  sx={{
                    borderColor: event.rsvp === 'attending' ? '#4c064c' : undefined,
                    color: event.rsvp === 'attending' ? '#4c064c' : 'white',
                    backgroundColor: event.rsvp === 'not_attending' ? '#4caf50' : event.rsvp === null ? '#4caf50' : undefined,
                    textTransform: 'none',
                    fontWeight: 'bold',
                    px: 4,
                    py: 1.5,
                    borderRadius: 2,
                    '&:hover': {
                      borderColor: event.rsvp === 'attending' ? '#6a0d6a' : undefined,
                      backgroundColor: event.rsvp === 'attending' ? '#f3e6f7' : '#388e3c',
                    },
                  }}
                >
                  {event.rsvp === 'attending' ? 'Withdraw RSVP' : 'Confirm RSVP'}
                </Button>
                <Button
                  variant="contained"
                  startIcon={<CalendarIcon />}
                  onClick={handleAddToCalendar}
                  sx={{
                    backgroundColor: '#4c064c',
                    color: 'white',
                    textTransform: 'none',
                    fontWeight: 'bold',
                    px: 4,
                    py: 1.5,
                    borderRadius: 2,
                    '&:hover': {
                      backgroundColor: '#6a0d6a',
                    },
                  }}
                >
                  Add to Calendar
                </Button>
              </Box>
            )}

            {/* Past Event Notice */}
            {isPastEvent && (
              <Box sx={{ 
                textAlign: 'center',
                pt: 2,
                pb: 1,
              }}>
                <Typography variant="body2" sx={{ 
                  color: '#999', 
                  fontStyle: 'italic',
                  backgroundColor: '#f5f5f5',
                  padding: '8px 16px',
                  borderRadius: 2,
                  border: '1px solid #e0e0e0'
                }}>
                  This event has already passed
                </Typography>
              </Box>
            )}
          </Box>
        </StyledDialogContent>
      </StyledDialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Three Dots Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            borderRadius: 2,
            mt: 1,
          }
        }}
      >
        <MenuItem onClick={handleReportEvent}>
          <ListItemIcon>
            <ReportIcon sx={{ color: '#666' }} />
          </ListItemIcon>
          <ListItemText>Report event</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleCopyLink}>
          <ListItemIcon>
            <LinkIcon sx={{ color: '#666' }} />
          </ListItemIcon>
          <ListItemText>Copy link</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleSendAsDM}>
          <ListItemIcon>
            <SendIcon sx={{ color: '#666' }} />
          </ListItemIcon>
          <ListItemText>Send as DM</ListItemText>
        </MenuItem>
      </Menu>

      {/* Report Event Modal */}
      <Dialog
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
          }
        }}
      >
        <DialogTitle sx={{ 
          backgroundColor: '#f5f5f5', 
          color: '#333',
          fontWeight: 'bold',
          fontSize: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          borderBottom: '1px solid #e0e0e0'
        }}>
          <Box sx={{ 
            width: 40, 
            height: 40, 
            borderRadius: '4px', 
            backgroundColor: '#666',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <ReportIcon sx={{ color: 'white' }} />
          </Box>
          REPORT
          <IconButton
            onClick={() => setReportModalOpen(false)}
            sx={{ 
              ml: 'auto',
              color: '#666',
              '&:hover': { backgroundColor: '#f0f0f0' }
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3, backgroundColor: '#f9f9f9' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 2 }}>
                ISSUE TYPE :
              </Typography>
              <FormControl fullWidth>
                <Select
                  value={reportIssueType}
                  onChange={(e) => setReportIssueType(e.target.value)}
                  displayEmpty
                  sx={{
                    backgroundColor: 'white',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#e0e0e0',
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select an issue type
                  </MenuItem>
                  {issueTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            
            <Box>
              <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 2 }}>
                DESCRIPTION :
              </Typography>
              <TextField
                multiline
                rows={4}
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Please provide details about the issue..."
                fullWidth
                sx={{
                  backgroundColor: 'white',
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#e0e0e0',
                    },
                  },
                }}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, backgroundColor: '#f9f9f9', justifyContent: 'center' }}>
          <Button
            onClick={handleSubmitReport}
            variant="contained"
            sx={{
              backgroundColor: '#8b4a6b',
              color: 'white',
              textTransform: 'uppercase',
              fontWeight: 'bold',
              px: 4,
              py: 1,
              '&:hover': {
                backgroundColor: '#7a3f5a',
              }
            }}
          >
            REPORT
          </Button>
        </DialogActions>
      </Dialog>

      {/* Send as DM Modal */}
      <Dialog
        open={dmModalOpen}
        onClose={() => setDmModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
          }
        }}
      >
        <DialogTitle sx={{ 
          backgroundColor: '#4c064c', 
          color: 'white',
          fontWeight: 'bold',
          fontSize: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <Box sx={{ 
            width: 40, 
            height: 40, 
            borderRadius: '50%', 
            backgroundColor: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <SendIcon />
          </Box>
          Send Event as DM
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                Select Recipients
              </Typography>
              <Autocomplete
                multiple
                options={mockPeople}
                value={selectedPeople}
                onChange={(event, newValue) => setSelectedPeople(newValue)}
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
              />
            </Box>

            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                Message
              </Typography>
              <TextField
                multiline
                rows={4}
                value={dmMessage}
                onChange={(e) => setDmMessage(e.target.value)}
                placeholder={`Hey! Check out this event: ${event?.title}`}
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': { borderColor: '#4c064c' },
                    '&.Mui-focused fieldset': { borderColor: '#4c064c' },
                  },
                }}
              />
            </Box>

            {event && (
              <Box sx={{ 
                backgroundColor: '#faf6fa', 
                border: '1px solid #e6c6f7',
                borderRadius: 2, 
                p: 2
              }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: '#4c064c', mb: 1 }}>
                  Event Preview:
                </Typography>
                <Typography variant="body2" sx={{ color: '#666', mb: 0.5 }}>
                  <strong>{event.title}</strong>
                </Typography>
                <Typography variant="caption" sx={{ color: '#666' }}>
                  {event.date.toLocaleDateString('en-US', { 
                    weekday: 'long',
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric'
                  })} • {event.location}
                </Typography>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button
            onClick={() => setDmModalOpen(false)}
            variant="outlined"
            sx={{ 
              borderColor: '#666',
              color: '#666',
              textTransform: 'none',
              fontWeight: 'bold',
              px: 3
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSendDM}
            variant="contained"
            sx={{ 
              backgroundColor: '#4c064c',
              color: 'white',
              textTransform: 'none',
              fontWeight: 'bold',
              px: 3,
              '&:hover': {
                backgroundColor: '#6a0d6a',
              }
            }}
          >
            Send DM
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default EventDetailModal; 