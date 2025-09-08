'use client';

import React from 'react';
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Event as EventIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  Group as GroupIcon
} from '@mui/icons-material';
import { Event } from './EventTypes';
import { getEventColor, getEventBgColor, getEventPriority } from './EventUtils';

interface EventCardProps {
  event: Event;
  variant?: 'compact' | 'detailed' | 'calendar';
  onEventClick?: (event: Event) => void;
  onToggleFavorite?: (eventId: string) => void;
  onRSVP?: (eventId: string) => void;
  showActions?: boolean;
  maxWidth?: string;
}

export default function EventCard({
  event,
  variant = 'compact',
  onEventClick,
  onToggleFavorite,
  onRSVP,
  showActions = true,
  maxWidth = '100%'
}: EventCardProps) {
  const eventColor = getEventColor(event.type);
  const eventBgColor = getEventBgColor(event.type);
  const priority = getEventPriority(event);
  const isNearCapacity = event.maxAttendees ? event.attendees / event.maxAttendees > 0.8 : false;

  const handleEventClick = () => {
    if (onEventClick) {
      onEventClick(event);
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite(event.id);
    }
  };

  const handleRSVP = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRSVP) {
      onRSVP(event.id);
    }
  };

  if (variant === 'calendar') {
    return (
      <Box
        sx={{
          width: '100%',
          maxWidth: maxWidth,
          cursor: onEventClick ? 'pointer' : 'default',
          transition: 'all 0.2s ease-in-out',
          '&:hover': onEventClick ? {
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          } : {},
        }}
        onClick={handleEventClick}
      >
        <Box
          sx={{
            bgcolor: eventBgColor,
            border: `2px solid ${eventColor}`,
            borderRadius: '8px',
            p: 1.5,
            position: 'relative',
            minHeight: '60px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            ...(priority === 'high' && {
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: 'linear-gradient(90deg, #ff9800, #ff5722)',
                borderRadius: '8px 8px 0 0'
              }
            })
          }}
        >
          {/* Event Title */}
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: '#1a1a1a',
              fontSize: '0.8rem',
              lineHeight: 1.2,
              mb: 0.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {event.title}
          </Typography>

          {/* Event Time */}
          <Typography
            variant="caption"
            sx={{
              color: '#666',
              fontSize: '0.7rem',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5
            }}
          >
            <TimeIcon sx={{ fontSize: 12 }} />
            {event.time}
          </Typography>

          {/* Favorite Star */}
          {showActions && (
            <IconButton
              size="small"
              onClick={handleToggleFavorite}
              sx={{
                position: 'absolute',
                top: 4,
                right: 4,
                p: 0.5,
                '&:hover': {
                  bgcolor: 'rgba(0, 0, 0, 0.04)'
                }
              }}
            >
              {event.isFavorite ? (
                <StarIcon sx={{ fontSize: 16, color: '#ff9800' }} />
              ) : (
                <StarBorderIcon sx={{ fontSize: 16, color: '#999' }} />
              )}
            </IconButton>
          )}

          {/* Capacity Warning */}
          {isNearCapacity && (
            <Chip
              label="Filling Fast"
              size="small"
              sx={{
                position: 'absolute',
                bottom: 4,
                right: 4,
                bgcolor: '#fff3e0',
                color: '#f57c00',
                fontSize: '0.6rem',
                height: 18,
                fontWeight: 600,
                '& .MuiChip-label': {
                  px: 0.5
                }
              }}
            />
          )}
        </Box>
      </Box>
    );
  }

  if (variant === 'detailed') {
    return (
      <Box
        sx={{
          width: '100%',
          maxWidth: maxWidth,
          cursor: onEventClick ? 'pointer' : 'default',
          transition: 'all 0.3s ease-in-out',
          '&:hover': onEventClick ? {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
          } : {},
          bgcolor: 'white',
          borderRadius: '16px',
          border: '1px solid #e0e0e0',
          overflow: 'hidden',
          position: 'relative',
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
        onClick={handleEventClick}
      >
        <Box sx={{ p: 3 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ flex: 1, mr: 2 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: '#1a1a1a',
                  mb: 1,
                  lineHeight: 1.3
                }}
              >
                {event.title}
              </Typography>
              <Chip
                label={event.type}
                size="small"
                sx={{
                  bgcolor: eventBgColor,
                  color: eventColor,
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  height: 26,
                  borderRadius: '13px'
                }}
              />
            </Box>
            
            {showActions && (
              <IconButton
                onClick={handleToggleFavorite}
                sx={{
                  '&:hover': {
                    bgcolor: 'rgba(0, 0, 0, 0.04)'
                  }
                }}
              >
                {event.isFavorite ? (
                  <StarIcon sx={{ color: '#ff9800' }} />
                ) : (
                  <StarBorderIcon sx={{ color: '#999' }} />
                )}
              </IconButton>
            )}
          </Box>

          {/* Description */}
          {event.description && (
            <Typography
              variant="body2"
              sx={{
                color: '#666',
                mb: 2,
                lineHeight: 1.5
              }}
            >
              {event.description}
            </Typography>
          )}

          {/* Event Details */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <EventIcon sx={{ fontSize: 20, color: eventColor }} />
              <Typography variant="body2" sx={{ color: '#333', fontWeight: 500 }}>
                {event.date.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <TimeIcon sx={{ fontSize: 20, color: eventColor }} />
              <Typography variant="body2" sx={{ color: '#666' }}>
                {event.time}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <LocationIcon sx={{ fontSize: 20, color: eventColor }} />
              <Typography variant="body2" sx={{ color: '#666' }}>
                {event.location}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <GroupIcon sx={{ fontSize: 20, color: eventColor }} />
              <Typography variant="body2" sx={{ color: '#666' }}>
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
                    fontWeight: 600
                  }}
                />
              )}
            </Box>
          </Box>

          {/* Organizer */}
          {event.organizer && (
            <Typography
              variant="caption"
              sx={{
                color: '#999',
                display: 'block',
                mb: 2
              }}
            >
              Organized by {event.organizer}
            </Typography>
          )}

          {/* Price */}
          {event.price !== undefined && (
            <Typography
              variant="h6"
              sx={{
                color: eventColor,
                fontWeight: 700,
                mb: 2
              }}
            >
              {event.price === 0 ? 'Free' : `${event.currency || '$'}${event.price}`}
            </Typography>
          )}

          {/* Action Buttons */}
          {showActions && (
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Box
                sx={{
                  flex: 1,
                  bgcolor: event.isRegistered ? '#e8f5e8' : eventColor,
                  color: event.isRegistered ? '#4caf50' : 'white',
                  borderRadius: '12px',
                  py: 1.5,
                  px: 2,
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    filter: 'brightness(0.9)'
                  }
                }}
                onClick={handleRSVP}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.9rem'
                  }}
                >
                  {event.isRegistered ? 'RSVP\'d' : 'RSVP'}
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    );
  }

  // Compact variant (default)
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: maxWidth,
        cursor: onEventClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease-in-out',
        '&:hover': onEventClick ? {
          transform: 'translateY(-1px)',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        } : {},
        bgcolor: 'white',
        borderRadius: '12px',
        border: '1px solid #e0e0e0',
        p: 2,
        position: 'relative'
      }}
      onClick={handleEventClick}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 600,
            color: '#1a1a1a',
            lineHeight: 1.3,
            flex: 1,
            mr: 1
          }}
        >
          {event.title}
        </Typography>
        
        {showActions && (
          <IconButton
            size="small"
            onClick={handleToggleFavorite}
            sx={{
              p: 0.5,
              '&:hover': {
                bgcolor: 'rgba(0, 0, 0, 0.04)'
              }
            }}
          >
            {event.isFavorite ? (
              <StarIcon sx={{ fontSize: 18, color: '#ff9800' }} />
            ) : (
              <StarBorderIcon sx={{ fontSize: 18, color: '#999' }} />
            )}
          </IconButton>
        )}
      </Box>

      {/* Type and Time */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Chip
          label={event.type}
          size="small"
          sx={{
            bgcolor: eventBgColor,
            color: eventColor,
            fontSize: '0.7rem',
            fontWeight: 600,
            height: 22
          }}
        />
        <Typography
          variant="caption"
          sx={{
            color: '#666',
            fontSize: '0.75rem'
          }}
        >
          {event.time}
        </Typography>
      </Box>

      {/* Location */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <LocationIcon sx={{ fontSize: 16, color: '#999' }} />
        <Typography
          variant="caption"
          sx={{
            color: '#666',
            fontSize: '0.75rem'
          }}
        >
          {event.location}
        </Typography>
      </Box>

      {/* Attendees */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <GroupIcon sx={{ fontSize: 16, color: '#999' }} />
        <Typography
          variant="caption"
          sx={{
            color: '#666',
            fontSize: '0.75rem'
          }}
        >
          {event.attendees}/{event.maxAttendees} attendees
        </Typography>
        {isNearCapacity && (
          <Chip
            label="Filling Fast"
            size="small"
            sx={{
              bgcolor: '#fff3e0',
              color: '#f57c00',
              fontSize: '0.6rem',
              height: 18,
              fontWeight: 600
            }}
          />
        )}
      </Box>

      {/* RSVP Button */}
      {showActions && (
        <Box
          sx={{
            bgcolor: event.isRegistered ? '#e8f5e8' : eventColor,
            color: event.isRegistered ? '#4caf50' : 'white',
            borderRadius: '8px',
            py: 1,
            px: 2,
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              filter: 'brightness(0.9)'
            }
          }}
          onClick={handleRSVP}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              fontSize: '0.8rem'
            }}
          >
            {event.isRegistered ? 'RSVP\'d' : 'RSVP'}
          </Typography>
        </Box>
      )}
    </Box>
  );
}
