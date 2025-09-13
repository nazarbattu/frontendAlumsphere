'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  Chip,
  Grid,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import {
  Close as CloseIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Event as EventIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Group as GroupIcon,
  Person as PersonIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { Event, EventDetails } from './EventTypes';
import { getEventDetails, updateEventRsvp } from '../../services/events';

interface EventDetailModalProps {
  open: boolean;
  onClose: () => void;
  event: Event | null;
  onRsvpUpdate: (eventId: string, rsvpStatus: 'attending' | 'not_attending' | null) => void;
  currentUser: string;
  onEdit: (event: Event) => void;
  onDelete: (eventId: string) => void;
  isPastEvent: boolean;
}

export default function EventDetailModal({
  open,
  onClose,
  event,
  onRsvpUpdate,
  currentUser,
  onEdit,
  onDelete,
  isPastEvent
}: EventDetailModalProps) {
  const [eventDetails, setEventDetails] = useState<EventDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRsvpLoading, setIsRsvpLoading] = useState(false);

  // Convert EventDetails to Event for compatibility
  const convertEventDetailsToEvent = (details: EventDetails): Event => {
    return {
      id: details.eventId,
      title: details.title,
      type: details.type as 'Networking' | 'Panel' | 'Workshop' | 'Competition' | 'Program' | 'Batch Reunion' | 'Conference' | 'Seminar',
      date: new Date(details.startDate),
      endDate: new Date(details.endDate),
      time: new Date(details.startDate).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      }),
      location: `${details.city}, ${details.state}, ${details.country}`,
      attendees: details.attendeeCount,
      maxAttendees: details.attendeeCount + 10, // Estimate max attendees
      description: details.description,
      isRegistered: details.rsvpStatus,
      isFavorite: false,
      organizer: details.createdByName,
      createdBy: details.createdById.toString(),
      hostedBy: details.createdByName,
      rsvp: details.rsvpStatus ? 'attending' : 'not_attending',
    };
  };

  // Fetch event details when modal opens
  useEffect(() => {
    if (open && event?.id) {
      const fetchEventDetails = async () => {
        try {
          setIsLoading(true);
          setError(null);
          const response = await getEventDetails({ eventId: event.id });
          setEventDetails(response.event);
        } catch (err) {
          console.error('Failed to fetch event details:', err);
          setError(err instanceof Error ? err.message : 'Failed to fetch event details');
        } finally {
          setIsLoading(false);
        }
      };

      fetchEventDetails();
    }
  }, [open, event?.id]);

  if (!event) return null;

  // Use API data if available, otherwise fall back to prop data
  const displayEvent = eventDetails ? convertEventDetailsToEvent(eventDetails) : event;
  
  // Check ownership using createdById from API data or createdBy from prop data
  const isOwner = eventDetails 
    ? eventDetails.createdById.toString() === currentUser
    : displayEvent.createdBy === currentUser;
    
  const isAttending = displayEvent.rsvp === 'attending';

  const handleRSVP = async () => {
    try {
      setIsRsvpLoading(true);
      const newRsvpStatus = !isAttending; // Toggle RSVP status
      
      await updateEventRsvp({
        eventId: displayEvent.id,
        rsvp: newRsvpStatus
      });
      
      // Update local state
      const newStatus = newRsvpStatus ? 'attending' : 'not_attending';
      onRsvpUpdate(displayEvent.id, newStatus);
      
      // If we have event details, update them too
      if (eventDetails) {
        setEventDetails({
          ...eventDetails,
          rsvpStatus: newRsvpStatus
        });
      }
    } catch (error) {
      console.error('Failed to update RSVP:', error);
      // You could show a toast notification here
    } finally {
      setIsRsvpLoading(false);
    }
  };

  const handleEdit = () => {
    onEdit(displayEvent);
    onClose();
  };

  const handleDelete = () => {
    onDelete(displayEvent.id);
    onClose();
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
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

  return (
    <Dialog
      open={open}
      onClose={onClose}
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
        {displayEvent.title}
        <Chip
          label={displayEvent.type || 'Event'}
          size="small"
          sx={{
            bgcolor: 'rgba(76, 6, 76, 0.2)',
            color: '#ffffff',
            border: '1px solid rgba(76, 6, 76, 0.3)',
            fontWeight: 600
          }}
        />
        <IconButton
          onClick={onClose}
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

      <DialogContent sx={{ p: 3, backgroundColor: '#1a1a1a' }}>
        {isLoading ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ color: '#cccccc' }}>
              Loading event details...
            </Typography>
          </Box>
        ) : error ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ color: '#ff6b6b', mb: 2 }}>
              Error loading event details
            </Typography>
            <Typography variant="body2" sx={{ color: '#999999' }}>
              {error}
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            {displayEvent.description && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#ffffff' }}>
                  Description
                </Typography>
                <Typography variant="body1" sx={{ color: '#cccccc', lineHeight: 1.6 }}>
                  {displayEvent.description}
                </Typography>
              </Box>
            )}

            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#ffffff' }}>
                Event Details
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <EventIcon sx={{ color: '#4c064c' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#999999', fontSize: '0.8rem' }}>
                        Start Date
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500, color: '#ffffff' }}>
                        {formatDate(displayEvent.date)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <TimeIcon sx={{ color: '#4c064c' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#999999', fontSize: '0.8rem' }}>
                        {displayEvent.endDate ? 'Duration' : 'Time'}
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500, color: '#ffffff' }}>
                        {formatTime(displayEvent.date)}
                        {displayEvent.endDate && ` - ${formatTime(displayEvent.endDate)}`}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                {displayEvent.endDate && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                      <EventIcon sx={{ color: '#4c064c' }} />
                      <Box>
                        <Typography variant="body2" sx={{ color: '#999999', fontSize: '0.8rem' }}>
                          End Date
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#ffffff' }}>
                          {formatDate(displayEvent.endDate)}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <LocationIcon sx={{ color: '#4c064c' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#999999', fontSize: '0.8rem' }}>
                        Location
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500, color: '#ffffff' }}>
                        {displayEvent.location}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                {displayEvent.hostedBy && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                      <PersonIcon sx={{ color: '#4c064c' }} />
                      <Box>
                        <Typography variant="body2" sx={{ color: '#999999', fontSize: '0.8rem' }}>
                          Hosted By
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#ffffff' }}>
                          {displayEvent.hostedBy}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ 
              bgcolor: '#2d2d2d', 
              border: '1px solid #404040',
              borderRadius: 2
            }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#ffffff' }}>
                  Event Actions
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {!isPastEvent && (
                    <Button
                      variant={isAttending ? "outlined" : "contained"}
                      fullWidth
                      onClick={handleRSVP}
                      disabled={isRsvpLoading}
                      startIcon={isRsvpLoading ? null : (isAttending ? <StarIcon /> : <StarBorderIcon />)}
                      sx={{
                        ...(isAttending ? {
                          borderColor: '#4caf50',
                          color: '#4caf50',
                          '&:hover': {
                            borderColor: '#45a049',
                            bgcolor: 'rgba(76, 175, 80, 0.1)'
                          }
                        } : {
                          bgcolor: '#4c064c',
                          '&:hover': {
                            bgcolor: '#6a0d6a'
                          }
                        }),
                        textTransform: 'none',
                        fontWeight: 600,
                        py: 1.5,
                        borderRadius: '8px',
                        opacity: isRsvpLoading ? 0.7 : 1
                      }}
                    >
                      {isRsvpLoading ? 'Updating...' : (isAttending ? 'Attending' : 'RSVP')}
                    </Button>
                  )}

                  {isOwner && (
                    <>
                      <Button
                        variant="outlined"
                        startIcon={<EditIcon />}
                        fullWidth
                        onClick={handleEdit}
                        sx={{
                          borderColor: '#ff9800',
                          color: '#ff9800',
                          textTransform: 'none',
                          fontWeight: 600,
                          py: 1.5,
                          borderRadius: '8px',
                          '&:hover': {
                            borderColor: '#f57c00',
                            bgcolor: 'rgba(255, 152, 0, 0.1)'
                          }
                        }}
                      >
                        Edit Event
                      </Button>

                      <Button
                        variant="outlined"
                        startIcon={<DeleteIcon />}
                        fullWidth
                        onClick={handleDelete}
                        sx={{
                          borderColor: '#f44336',
                          color: '#f44336',
                          textTransform: 'none',
                          fontWeight: 600,
                          py: 1.5,
                          borderRadius: '8px',
                          '&:hover': {
                            borderColor: '#d32f2f',
                            bgcolor: 'rgba(244, 67, 54, 0.1)'
                          }
                        }}
                      >
                        Delete Event
                      </Button>
                    </>
                  )}
                </Box>

                {isPastEvent && (
                  <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <Chip 
                      label="Past Event" 
                      size="small" 
                      sx={{ 
                        backgroundColor: '#ffebee', 
                        color: '#d32f2f',
                        fontWeight: 'bold',
                      }} 
                    />
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        )}
      </DialogContent>
    </Dialog>
  );
}