'use client';

import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Badge
} from '@mui/material';
import {
  Event as EventIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Group as GroupIcon,
  TrendingUp as TrendingIcon,
  Star as StarIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import { Event } from '../../features/Blogs/BlogTypes';

interface UpcomingEventsProps {
  events: Event[];
  onEventClick?: (event: Event) => void;
  onRegister?: (eventId: string) => void;
}

export default function UpcomingEvents({
  events,
  onEventClick,
  onRegister
}: UpcomingEventsProps) {
  const formatRelativeDate = (date: Date) => {
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'tomorrow';
    if (diffDays < 0) return 'past';
    return `in ${diffDays} days`;
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'Networking': return '#4caf50';
      case 'Panel': return '#2196f3';
      case 'Workshop': return '#ff9800';
      case 'Competition': return '#f44336';
      case 'Program': return '#9c27b0';
      default: return '#757575';
    }
  };

  const getEventBgColor = (type: string) => {
    switch (type) {
      case 'Networking': return '#e8f5e8';
      case 'Panel': return '#e3f2fd';
      case 'Workshop': return '#fff3e0';
      case 'Competition': return '#ffebee';
      case 'Program': return '#f3e5f5';
      default: return '#f5f5f5';
    }
  };

  const getEventPriority = (event: Event) => {
    if (event.maxAttendees && event.attendees / event.maxAttendees > 0.8) return 'high';
    if (event.maxAttendees && event.attendees / event.maxAttendees > 0.5) return 'medium';
    return 'low';
  };

  const handleEventClick = (event: Event) => {
    if (onEventClick) {
      onEventClick(event);
    }
  };

  const handleRSVP = (e: React.MouseEvent, eventId: string) => {
    e.stopPropagation();
    if (onRegister) {
      onRegister(eventId);
    }
  };

  if (events.length === 0) {
    return (
      <Box sx={{ 
        p: 4, 
        textAlign: 'center',
        color: '#666',
        bgcolor: '#f8f9fa',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <CalendarIcon sx={{ fontSize: 64, color: '#ccc', mb: 3 }} />
        <Typography variant="h6" sx={{ mb: 2, color: '#999' }}>
          No upcoming events
        </Typography>
        <Typography variant="body2" sx={{ color: '#999', maxWidth: 200 }}>
          Check back later for exciting events and opportunities!
        </Typography>
      </Box>
    );
  }

  // Sort events by date (closest first)
  const sortedEvents = [...events].sort((a, b) => {
    return a.date.getTime() - b.date.getTime();
  });

  return (
    <Box sx={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      minHeight: 0, // Important for flex child to shrink properly
      width: '100%',
      bgcolor: '#f8f9fa'
    }}>
      {/* Header with Gradient Background */}
      <Box sx={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        pt: 3,
        pb: 2,
        px: 3,
        borderBottom: '1px solid #e0e0e0',
        flexShrink: 0, // Prevent header from shrinking
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Background Pattern */}
        <Box sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '100px',
          height: '100px',
          background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
          transform: 'translate(30px, -30px)'
        }} />
        
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2, 
          mb: 0.5,
          position: 'relative',
          zIndex: 1
        }}>
          <Box sx={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid rgba(255,255,255,0.3)',
            backdropFilter: 'blur(10px)'
          }}>
            <CalendarIcon sx={{ fontSize: 22, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ 
              fontWeight: 700, 
              color: 'white',
              textShadow: '0 2px 4px rgba(0,0,0,0.1)',
              mb: 0.5
            }}>
              Upcoming Events
            </Typography>
            <Typography variant="body2" sx={{ 
              color: 'rgba(255,255,255,0.9)', 
              fontWeight: 500,
              textShadow: '0 1px 2px rgba(0,0,0,0.1)',
              fontSize: '0.85rem'
            }}>
              {events.length} event{events.length !== 1 ? 's' : ''} coming up
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Events List - Scrollable container with proper padding */}
      <Box sx={{ 
        flex: 1, 
        overflow: 'auto',
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        minHeight: 0, // Important for flex child to shrink properly
        bgcolor: '#f8f9fa'
      }}>
        {sortedEvents.map((event, index) => {
          const priority = getEventPriority(event);
          const isNearCapacity = event.maxAttendees ? event.attendees / event.maxAttendees > 0.8 : false;
          const eventColor = getEventColor(event.type);
          const eventBgColor = getEventBgColor(event.type);
          
          return (
            <Card
              key={event.id}
              sx={{
                cursor: onEventClick ? 'pointer' : 'default',
                transition: 'all 0.3s ease-in-out',
                '&:hover': onEventClick ? {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
                } : {},
                border: 'none',
                borderRadius: '16px',
                position: 'relative',
                flexShrink: 0, // Prevent cards from shrinking
                bgcolor: 'white',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                ...(priority === 'high' && {
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: 'linear-gradient(90deg, #ff9800, #ff5722)',
                    borderRadius: '16px 16px 0 0'
                  }
                })
              }}
              onClick={() => handleEventClick(event)}
            >
              <CardContent sx={{ 
                p: 3,
                height: '100%',
                display: 'flex',
                flexDirection: 'column'
              }}>
                {/* Event Header */}
                <Box sx={{ mb: 2.5, flexShrink: 0 }}>
                  {/* Title */}
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: '#1a1a1a',
                      mb: 1.5,
                      lineHeight: 1.3,
                      fontSize: '1.1rem'
                    }}
                  >
                    {event.title}
                  </Typography>

                  {/* Type Tag */}
                  <Chip
                    label={event.type}
                    size="small"
                    sx={{
                      bgcolor: eventBgColor,
                      color: eventColor,
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      height: 26,
                      borderRadius: '13px',
                      '& .MuiChip-label': {
                        px: 1.5
                      }
                    }}
                  />

                  {/* Description */}
                  {event.description && (
                    <Typography
                      variant="body2"
                      sx={{
                        color: '#666',
                        mt: 2,
                        lineHeight: 1.5,
                        fontSize: '0.85rem'
                      }}
                    >
                      {event.description}
                    </Typography>
                  )}
                </Box>

                {/* Event Details */}
                <Box sx={{ 
                  mb: 3, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: 2,
                  flexShrink: 0
                }}>
                  {/* Date */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        bgcolor: eventBgColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: `2px solid ${eventColor}`,
                        flexShrink: 0
                      }}
                    >
                      <EventIcon sx={{ fontSize: 18, color: eventColor }} />
                    </Box>
                    <Typography variant="body2" sx={{ color: '#333', fontWeight: 600, fontSize: '0.9rem' }}>
                      {formatRelativeDate(event.date)}
                    </Typography>
                  </Box>

                  {/* Time */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <TimeIcon sx={{ fontSize: 20, color: eventColor, flexShrink: 0 }} />
                    <Typography variant="body2" sx={{ color: '#666', fontSize: '0.9rem' }}>
                      {event.time}
                    </Typography>
                  </Box>

                  {/* Location */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <LocationIcon sx={{ fontSize: 20, color: eventColor, flexShrink: 0 }} />
                    <Typography variant="body2" sx={{ color: '#666', fontSize: '0.9rem' }}>
                      {event.location}
                    </Typography>
                  </Box>

                  {/* Attendees */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <GroupIcon sx={{ fontSize: 20, color: eventColor, flexShrink: 0 }} />
                    <Typography variant="body2" sx={{ color: '#666', fontSize: '0.9rem' }}>
                      {event.attendees}/{event.maxAttendees} attendees
                    </Typography>
                    {isNearCapacity && (
                      <Chip
                        label="Filling Fast"
                        size="small"
                        sx={{
                          bgcolor: '#fff3e0',
                          color: '#f57c00',
                          fontSize: '0.65rem',
                          height: 22,
                          ml: 1,
                          fontWeight: 600,
                          borderRadius: '11px'
                        }}
                      />
                    )}
                  </Box>
                </Box>

                {/* Action Buttons - Push to bottom */}
                <Box sx={{ 
                  display: 'flex', 
                  gap: 1.5, 
                  mt: 'auto', // Push buttons to bottom
                  flexShrink: 0
                }}>
                  <Button
                    variant={event.isRegistered ? "outlined" : "contained"}
                    size="small"
                    fullWidth
                    onClick={(e) => handleRSVP(e, event.id)}
                    sx={{
                      textTransform: 'none',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      borderRadius: '12px',
                      py: 1,
                      ...(event.isRegistered ? {
                        borderColor: '#4caf50',
                        color: '#4caf50',
                        '&:hover': {
                          borderColor: '#45a049',
                          bgcolor: 'rgba(76, 175, 80, 0.04)'
                        }
                      } : {
                        bgcolor: eventColor,
                        '&:hover': { 
                          bgcolor: eventColor,
                          filter: 'brightness(0.9)'
                        }
                      })
                    }}
                  >
                    {event.isRegistered ? 'RSVP\'d' : 'RSVP'}
                  </Button>

                  {event.isRegistered && (
                    <Button
                      variant="outlined"
                      size="small"
                      sx={{
                        textTransform: 'none',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        borderColor: '#ff9800',
                        color: '#ff9800',
                        borderRadius: '12px',
                        py: 1,
                        '&:hover': {
                          borderColor: '#f57c00',
                          bgcolor: 'rgba(255, 152, 0, 0.04)'
                        }
                      }}
                    >
                      Details
                    </Button>
                  )}
                </Box>

                {/* RSVP Status Indicator - Star for RSVP'd events */}
                {event.isRegistered && (
                  <Box sx={{ 
                    position: 'absolute', 
                    top: 12, 
                    right: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        bgcolor: '#fff3e0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid #ff9800',
                        boxShadow: '0 4px 12px rgba(255, 152, 0, 0.3)'
                      }}
                    >
                      <StarIcon sx={{ fontSize: 18, color: '#ff9800' }} />
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
}
