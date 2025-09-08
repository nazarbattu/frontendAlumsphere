'use client';

import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Grid,
  Paper,
  Tooltip
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Today as TodayIcon,
  Add as AddIcon,
  Event as EventIcon
} from '@mui/icons-material';
import { Event } from './EventTypes';
import EventCard from './EventCard';
import {
  getDaysInMonth,
  getFirstDayOfMonth,
  getLastDayOfMonth,
  getDaysInPreviousMonth,
  isSameDay,
  isToday,
  isSameMonth,
  formatMonthYear,
  getEventsForDate,
  getEventsForMonth
} from './EventUtils';

interface CalendarProps {
  events: Event[];
  onEventClick?: (event: Event) => void;
  onToggleFavorite?: (eventId: string) => void;
  onRSVP?: (eventId: string) => void;
  onCreateEvent?: () => void;
  onMyEvents?: () => void;
  initialDate?: Date;
}

const DAYS_OF_WEEK = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

export default function Calendar({
  events,
  onEventClick,
  onToggleFavorite,
  onRSVP,
  onCreateEvent,
  onMyEvents,
  initialDate = new Date()
}: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(initialDate);

  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const lastDay = getLastDayOfMonth(currentDate);
    const daysInPreviousMonth = getDaysInPreviousMonth(currentDate);
    
    const calendarDays = [];
    
    // Previous month's trailing days
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = daysInPreviousMonth - i;
      const date = new Date(year, month - 1, day);
      calendarDays.push({
        date,
        isCurrentMonth: false,
        isToday: isToday(date),
        events: getEventsForDate(events, date)
      });
    }
    
    // Current month's days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      calendarDays.push({
        date,
        isCurrentMonth: true,
        isToday: isToday(date),
        events: getEventsForDate(events, date)
      });
    }
    
    // Next month's leading days
    const remainingDays = 42 - calendarDays.length; // 6 weeks * 7 days
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day);
      calendarDays.push({
        date,
        isCurrentMonth: false,
        isToday: isToday(date),
        events: getEventsForDate(events, date)
      });
    }
    
    return calendarDays;
  }, [currentDate, events]);

  const handlePreviousMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleEventClick = (event: Event) => {
    if (onEventClick) {
      onEventClick(event);
    }
  };

  const handleToggleFavorite = (eventId: string) => {
    if (onToggleFavorite) {
      onToggleFavorite(eventId);
    }
  };

  const handleRSVP = (eventId: string) => {
    if (onRSVP) {
      onRSVP(eventId);
    }
  };

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        mb: 3,
        px: 1
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <EventIcon sx={{ fontSize: 32, color: '#6B46C1' }} />
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: '#1a1a1a',
                fontSize: '2rem'
              }}
            >
              EVENTS
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {onMyEvents && (
            <Button
              variant="outlined"
              onClick={onMyEvents}
              sx={{
                borderColor: '#6B46C1',
                color: '#6B46C1',
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                py: 1,
                borderRadius: '8px',
                '&:hover': {
                  borderColor: '#5B21B6',
                  bgcolor: 'rgba(107, 70, 193, 0.04)'
                }
              }}
            >
              My Events
            </Button>
          )}
          
          {onCreateEvent && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={onCreateEvent}
              sx={{
                bgcolor: '#6B46C1',
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                py: 1,
                borderRadius: '8px',
                '&:hover': {
                  bgcolor: '#5B21B6'
                }
              }}
            >
              Create an Event
            </Button>
          )}
        </Box>
      </Box>

      {/* Calendar Navigation */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        gap: 3,
        mb: 3
      }}>
        <Button
          variant="outlined"
          startIcon={<TodayIcon />}
          onClick={handleToday}
          sx={{
            borderColor: '#6B46C1',
            color: '#6B46C1',
            textTransform: 'none',
            fontWeight: 600,
            px: 2,
            py: 1,
            borderRadius: '8px',
            '&:hover': {
              borderColor: '#5B21B6',
              bgcolor: 'rgba(107, 70, 193, 0.04)'
            }
          }}
        >
          Today
        </Button>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            onClick={handlePreviousMonth}
            sx={{
              color: '#6B46C1',
              '&:hover': {
                bgcolor: 'rgba(107, 70, 193, 0.1)'
              }
            }}
          >
            <ChevronLeftIcon />
          </IconButton>

          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: '#1a1a1a',
              minWidth: '200px',
              textAlign: 'center'
            }}
          >
            {formatMonthYear(currentDate)}
          </Typography>

          <IconButton
            onClick={handleNextMonth}
            sx={{
              color: '#6B46C1',
              '&:hover': {
                bgcolor: 'rgba(107, 70, 193, 0.1)'
              }
            }}
          >
            <ChevronRightIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Calendar Grid */}
      <Paper
        elevation={0}
        sx={{
          flex: 1,
          border: '1px solid #e0e0e0',
          borderRadius: '12px',
          overflow: 'hidden',
          bgcolor: 'white'
        }}
      >
        {/* Days of Week Header */}
        <Grid container sx={{ borderBottom: '1px solid #e0e0e0' }}>
          {DAYS_OF_WEEK.map((day) => (
            <Grid
              item
              xs={12/7}
              key={day}
              sx={{
                borderRight: '1px solid #e0e0e0',
                '&:last-child': {
                  borderRight: 'none'
                }
              }}
            >
              <Box
                sx={{
                  py: 2,
                  textAlign: 'center',
                  bgcolor: '#f8f9fa',
                  borderBottom: '1px solid #e0e0e0'
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: '#6B46C1',
                    fontSize: '0.9rem',
                    textTransform: 'uppercase'
                  }}
                >
                  {day}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* Calendar Days */}
        <Grid container sx={{ flex: 1 }}>
          {calendarData.map((dayData, index) => (
            <Grid
              item
              xs={12/7}
              key={`${dayData.date.getFullYear()}-${dayData.date.getMonth()}-${dayData.date.getDate()}`}
              sx={{
                borderRight: '1px solid #e0e0e0',
                borderBottom: '1px solid #e0e0e0',
                '&:nth-child(7n)': {
                  borderRight: 'none'
                },
                '&:nth-last-child(-n+7)': {
                  borderBottom: 'none'
                },
                minHeight: '120px',
                position: 'relative'
              }}
            >
              <Box
                sx={{
                  height: '100%',
                  p: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: dayData.isCurrentMonth ? 'white' : '#fafafa',
                  position: 'relative',
                  ...(dayData.isToday && {
                    bgcolor: '#f3e8ff',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      border: '2px solid #6B46C1',
                      borderRadius: '4px',
                      pointerEvents: 'none'
                    }
                  })
                }}
              >
                {/* Date Number */}
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: dayData.isToday ? 700 : 500,
                    color: dayData.isCurrentMonth 
                      ? (dayData.isToday ? '#6B46C1' : '#1a1a1a')
                      : '#999',
                    fontSize: '0.9rem',
                    mb: 1,
                    alignSelf: 'flex-start'
                  }}
                >
                  {dayData.date.getDate()}
                </Typography>

                {/* Events */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  {dayData.events.slice(0, 3).map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      variant="calendar"
                      onEventClick={handleEventClick}
                      onToggleFavorite={handleToggleFavorite}
                      onRSVP={handleRSVP}
                      maxWidth="100%"
                    />
                  ))}
                  
                  {/* More events indicator */}
                  {dayData.events.length > 3 && (
                    <Box
                      sx={{
                        bgcolor: '#e0e0e0',
                        color: '#666',
                        borderRadius: '4px',
                        py: 0.5,
                        px: 1,
                        textAlign: 'center',
                        cursor: 'pointer',
                        '&:hover': {
                          bgcolor: '#d0d0d0'
                        }
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontSize: '0.7rem',
                          fontWeight: 500
                        }}
                      >
                        +{dayData.events.length - 3} more
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>
    </Box>
  );
}