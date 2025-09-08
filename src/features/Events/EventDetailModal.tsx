'use client';

import React from 'react';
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

interface Event {
  id: string;
  title: string;
  date: Date;
  endDate?: Date;
  description?: string;
  location?: string;
  type?: string;
  hostedBy?: string;
  rsvp?: 'attending' | 'not_attending' | null;
  createdBy?: string;
}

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
  if (!event) return null;

  const isOwner = event.createdBy === currentUser;
  const isAttending = event.rsvp === 'attending';

  const handleRSVP = () => {
    const newStatus = isAttending ? null : 'attending';
    onRsvpUpdate(event.id, newStatus);
  };

  const handleEdit = () => {
    onEdit(event);
    onClose();
  };

  const handleDelete = () => {
    onDelete(event.id);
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
          borderRadius: '16px',
          backgroundColor: '#2d2d2d',
          color: '#ffffff'
        }
      }}
    >
      <DialogTitle sx={{ 
        pb: 2,
        borderBottom: '1px solid #404040',
        position: 'relative',
        backgroundColor: '#8B5CF6',
        color: 'white'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              bgcolor: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid rgba(255,255,255,0.3)'
            }}
          >
            <EventIcon sx={{ fontSize: 24, color: 'white' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'white', mb: 0.5 }}>
              {event.title}
            </Typography>
            <Chip
              label={event.type || 'Event'}
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontWeight: 600
              }}
            />
          </Box>
        </Box>
        
        <IconButton
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 16,
            top: 16,
            color: 'white',
            '&:hover': {
              bgcolor: 'rgba(255,255,255,0.1)'
            }
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3, backgroundColor: '#2d2d2d' }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            {event.description && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#ffffff' }}>
                  Description
                </Typography>
                <Typography variant="body1" sx={{ color: '#cccccc', lineHeight: 1.6 }}>
                  {event.description}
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
                    <EventIcon sx={{ color: '#8B5CF6' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#999999', fontSize: '0.8rem' }}>
                        Date
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500, color: '#ffffff' }}>
                        {formatDate(event.date)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <TimeIcon sx={{ color: '#8B5CF6' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#999999', fontSize: '0.8rem' }}>
                        Time
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500, color: '#ffffff' }}>
                        {formatTime(event.date)}
                        {event.endDate && ` - ${formatTime(event.endDate)}`}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <LocationIcon sx={{ color: '#8B5CF6' }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#999999', fontSize: '0.8rem' }}>
                        Location
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500, color: '#ffffff' }}>
                        {event.location}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                {event.hostedBy && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                      <PersonIcon sx={{ color: '#8B5CF6' }} />
                      <Box>
                        <Typography variant="body2" sx={{ color: '#999999', fontSize: '0.8rem' }}>
                          Hosted By
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: '#ffffff' }}>
                          {event.hostedBy}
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
              bgcolor: '#3a3a3a', 
              border: '1px solid #404040',
              borderRadius: '12px'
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
                      startIcon={isAttending ? <StarIcon /> : <StarBorderIcon />}
                      sx={{
                        ...(isAttending ? {
                          borderColor: '#4caf50',
                          color: '#4caf50',
                          '&:hover': {
                            borderColor: '#45a049',
                            bgcolor: 'rgba(76, 175, 80, 0.1)'
                          }
                        } : {
                          bgcolor: '#8B5CF6',
                          '&:hover': {
                            bgcolor: '#A855F7'
                          }
                        }),
                        textTransform: 'none',
                        fontWeight: 600,
                        py: 1.5,
                        borderRadius: '8px'
                      }}
                    >
                      {isAttending ? 'Attending' : 'RSVP'}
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
      </DialogContent>
    </Dialog>
  );
}