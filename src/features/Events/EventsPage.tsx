'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Paper,
  Grid,
  Chip,
  styled,
  Popover,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Add as AddIcon,
  CalendarToday as CalendarTodayIcon,
  Star as StarIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Event as EventIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { MonthCalendar } from '@mui/x-date-pickers/MonthCalendar';
import { YearCalendar } from '@mui/x-date-pickers/YearCalendar';
import EventCreateModal, { EventData } from './EventCreateModal';
import EventDetailModal from './EventDetailModal';

const CalendarDay = styled(Box)(({ theme }) => ({
  minHeight: 180,
  height: 'auto',
  border: '1px solid #404040',
  padding: 8,
  cursor: 'pointer',
  backgroundColor: '#3a3a3a',
  transition: 'all 0.2s ease',
  position: 'relative',
  overflow: 'visible',
  zIndex: 1,
  '& > *': {
    overflow: 'visible',
    position: 'relative',
  },
  '&:has([style*="position: absolute"])': {
    zIndex: 'auto',
  },
  // Hover styles are now handled in the component's sx prop
  '&.other-month': {
    color: '#666666',
    backgroundColor: '#2a2a2a',
  },
  '&.today': {
    border: '2px solid #4c064c',
    borderRadius: '8px',
    backgroundColor: 'rgba(76, 6, 76, 0.15)',
    fontWeight: 'bold',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 4,
      right: 4,
      width: 8,
      height: 8,
      borderRadius: '50%',
      backgroundColor: '#4c064c',
    }
  },
}));

const EventChip = styled(Chip)(({ theme }) => ({
  backgroundColor: 'rgba(76, 6, 76, 0.2)',
  color: '#ffffff',
  border: '1px solid rgba(76, 6, 76, 0.3)',
  borderRadius: 8,
  fontSize: '0.75rem',
  height: 24,
  margin: '2px 0',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  '&:hover': {
    backgroundColor: 'rgba(76, 6, 76, 0.3)',
    transform: 'scale(1.02)',
  },
  '& .MuiChip-label': {
    padding: '0 8px',
    fontWeight: 500,
  },
}));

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
  createdBy?: string; // Email or ID of the user who created the event
}

const EventsPage: React.FC = () => {
  // Mock current user - in real app, this would come from AuthContext
  const currentUser = 'john.doe@alumsphere.com'; // Mock current user email
  
  const [currentDate, setCurrentDate] = useState<Date | null>(null); // Current month and year
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [datePickerAnchor, setDatePickerAnchor] = useState<HTMLElement | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const [myEventsModalOpen, setMyEventsModalOpen] = useState(false);
  const [returnToMyEvents, setReturnToMyEvents] = useState(false);
  const [pickerView, setPickerView] = useState<'year' | 'month'>('year');
  const [expandedDate, setExpandedDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<Event[]>([
    {
      id: '1',
      title: 'Y-08 Batch Get-Together',
      date: new Date(2025, 7, 4), // August 4, 2025
      endDate: new Date(2025, 7, 4, 22, 0), // Same day, 10 PM
      description: 'Oportet uti solum de actibus prosequtionem et fugam, haec leniter et blandus et reservato. Quae tibi placent quicunq prosunt aut diligebat multum, quod memor sis ad communia sunt ab initio minima. Quod si, exempli gratia, cupidum rerum in propria sunt ceramic calicem, admonere te solum Ceramic, quod sit generalis poculis, in cuius es tu cupidum. Deinde, si erumpit, non turbarentur.',
      location: 'Isabella Hotel, Bellandur, Bengaluru, Karnataka, India',
      type: 'Alumni Meetup',
      hostedBy: 'Alumni Association',
      rsvp: null,
      createdBy: 'john.doe@alumsphere.com', // Created by current user
    },
    {
      id: '2',
      title: 'Career Fair 2025',
      date: new Date(2025, 7, 15), // August 15, 2025
      endDate: new Date(2025, 7, 15, 18, 0), // Same day, 6 PM
      description: 'Annual career fair featuring top companies looking to hire alumni. Network with industry leaders and explore new opportunities.',
      location: 'Main Campus Auditorium',
      type: 'Career Fair',
      hostedBy: 'Career Services',
      rsvp: null,
      createdBy: 'admin@alumsphere.com', // Created by different user
    },
  ]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Initialize currentDate on client side to avoid hydration mismatch
  useEffect(() => {
    if (!currentDate) {
      setCurrentDate(new Date());
    }
  }, [currentDate]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    while (current <= lastDay || current.getDay() !== 0) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const isCurrentMonth = (date: Date) => {
    return currentDate ? date.getMonth() === currentDate.getMonth() : false;
  };

  const handlePreviousMonth = () => {
    if (currentDate) {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    }
  };

  const handleNextMonth = () => {
    if (currentDate) {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    }
  };

  const handleDateChange = (newDate: Date | null) => {
    if (newDate) {
      setCurrentDate(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
    }
  };

  const handleCreateEvent = () => {
    setEditingEvent(null); // Clear any editing state
    setIsModalOpen(true);
  };

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleDeleteEvent = (eventId: string) => {
    const eventToDelete = events.find(event => event.id === eventId);
    if (eventToDelete) {
      setEventToDelete(eventToDelete);
      setDeleteDialogOpen(true);
    }
  };

  const handleConfirmDelete = () => {
    if (eventToDelete) {
      setEvents(prev => prev.filter(event => event.id !== eventToDelete.id));
      // Close detail modal if it's showing the deleted event
      if (selectedEvent?.id === eventToDelete.id) {
        handleCloseDetailModal();
      }
      setDeleteDialogOpen(false);
      setEventToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setEventToDelete(null);
  };

  const handleEventSubmit = (eventData: EventData) => {
    if (editingEvent) {
      // Update existing event
      const updatedEvent: Event = {
        ...editingEvent,
        title: eventData.title,
        date: eventData.startDate,
        endDate: eventData.endDate,
        description: eventData.description,
        location: eventData.location,
        type: eventData.type === 'Other' ? eventData.customType || 'Other' : eventData.type,
      };
      
      setEvents(prev => 
        prev.map(event => 
          event.id === editingEvent.id ? updatedEvent : event
        )
      );
      
      // Update selected event if it's the one being edited
      if (selectedEvent?.id === editingEvent.id) {
        setSelectedEvent(updatedEvent);
      }
    } else {
      // Create new event
    const newEvent: Event = {
      id: `event-${Math.random().toString(36).substr(2, 9)}`,
      title: eventData.title,
      date: eventData.startDate,
      endDate: eventData.endDate,
      description: eventData.description,
      location: eventData.location,
      type: eventData.type === 'Other' ? eventData.customType || 'Other' : eventData.type,
        hostedBy: 'Alumni Association',
        rsvp: null,
        createdBy: currentUser // Add current user as creator
    };
    
    setEvents(prev => [...prev, newEvent]);
    }
    
    // Close the modal after successful submission
    setIsModalOpen(false);
    setEditingEvent(null); // Clear editing state
  };

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedEvent(null);
    // If we came from My Events modal, return to it
    if (returnToMyEvents) {
      setMyEventsModalOpen(true);
      setReturnToMyEvents(false);
    }
  };

  const handleRsvpUpdate = (eventId: string, rsvpStatus: 'attending' | 'not_attending' | null) => {
    setEvents(prevEvents => 
      prevEvents.map(event => 
        event.id === eventId 
          ? { ...event, rsvp: rsvpStatus }
          : event
      )
    );
    
    // Update selected event if it's the one being updated
    if (selectedEvent && selectedEvent.id === eventId) {
      setSelectedEvent(prev => prev ? { ...prev, rsvp: rsvpStatus } : null);
    }
  };

  // Don't render until currentDate is initialized
  if (!currentDate) {
    return (
      <Box sx={{ p: 3, height: '100%', backgroundColor: '#1a1a1a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="h6" sx={{ color: '#ffffff' }}>Loading...</Typography>
      </Box>
    );
  }

  const days = getDaysInMonth(currentDate);
  const weekDays = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventStartDate = new Date(event.date);
      const checkDate = new Date(date);
      
      // Set times to start of day for accurate date comparison
      eventStartDate.setHours(0, 0, 0, 0);
      checkDate.setHours(0, 0, 0, 0);
      
      // Only show events on their start date for continuous bar display
      return checkDate.getTime() === eventStartDate.getTime();
    });
  };

  const isEventStartDate = (event: Event, date: Date) => {
    const eventStartDate = new Date(event.date);
    const checkDate = new Date(date);
    
    eventStartDate.setHours(0, 0, 0, 0);
    checkDate.setHours(0, 0, 0, 0);
    
    return checkDate.getTime() === eventStartDate.getTime();
  };

  const isEventEndDate = (event: Event, date: Date) => {
    const eventEndDate = event.endDate ? new Date(event.endDate) : new Date(event.date);
    const checkDate = new Date(date);
    
    eventEndDate.setHours(0, 0, 0, 0);
    checkDate.setHours(0, 0, 0, 0);
    
    return checkDate.getTime() === eventEndDate.getTime();
  };

  const isEventMiddleDate = (event: Event, date: Date) => {
    const eventStartDate = new Date(event.date);
    const eventEndDate = event.endDate ? new Date(event.endDate) : new Date(event.date);
    const checkDate = new Date(date);
    
    eventStartDate.setHours(0, 0, 0, 0);
    eventEndDate.setHours(0, 0, 0, 0);
    checkDate.setHours(0, 0, 0, 0);
    
    return checkDate > eventStartDate && checkDate < eventEndDate;
  };

  const getAllEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventStartDate = new Date(event.date);
      const eventEndDate = event.endDate ? new Date(event.endDate) : new Date(event.date);
      const checkDate = new Date(date);
      
      // Set times to start of day for accurate date comparison
      eventStartDate.setHours(0, 0, 0, 0);
      eventEndDate.setHours(23, 59, 59, 999);
      checkDate.setHours(0, 0, 0, 0);
      
      // Check if the date falls within the event's date range
      return checkDate >= eventStartDate && checkDate <= eventEndDate;
    });
  };

  const getEventSpanDays = (event: Event) => {
    const startDate = new Date(event.date);
    const endDate = event.endDate ? new Date(event.endDate) : new Date(event.date);
    
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    
    const diffTime = endDate.getTime() - startDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    return diffDays;
  };

  const getMyEvents = () => {
    return events.filter(event => event.createdBy === currentUser);
  };

  const isPastEvent = (event: Event) => {
    const now = new Date();
    const eventEndDate = event.endDate || event.date;
    return eventEndDate < now;
  };

  const handleDatePickerOpen = (event: React.MouseEvent<HTMLElement>) => {
    setDatePickerAnchor(event.currentTarget);
  };

  const handleDatePickerClose = () => {
    setDatePickerAnchor(null);
  };

  const handleDayClick = (date: Date, dayEvents: Event[]) => {
    // Get all events for this day (including multi-day events)
    const allDayEvents = getAllEventsForDate(date);
    
    if (allDayEvents.length > 0) {
      // Toggle expansion - if same date clicked, collapse, otherwise expand
      if (expandedDate && 
          expandedDate.getDate() === date.getDate() && 
          expandedDate.getMonth() === date.getMonth() && 
          expandedDate.getFullYear() === date.getFullYear()) {
        setExpandedDate(null);
      } else {
        setExpandedDate(date);
      }
    }
  };

    // Render ALL events in overlay with unified lane management
  const renderAllEventsOverlay = () => {
    const eventSegments: Array<{
      event: Event,
      rowIndex: number,
      startCol: number,
      endCol: number,
      isStart: boolean,
      isEnd: boolean,
      segmentIndex: number
    }> = [];
    
    // Get the first and last day of the current calendar view
    const firstCalendarDay = days[0];
    const lastCalendarDay = days[days.length - 1];
    
    // Check ALL events in the system (both single-day and multi-day)
    events.forEach(event => {
      const spanDays = getEventSpanDays(event);
      
      // Handle both single-day and multi-day events
      if (spanDays >= 1) {
        const eventStartDate = new Date(event.date);
        const eventEndDate = event.endDate ? new Date(event.endDate) : new Date(eventStartDate.getTime() + (spanDays - 1) * 24 * 60 * 60 * 1000);
        
        // Check if this event intersects with the current calendar view
        const calendarStart = new Date(firstCalendarDay);
        calendarStart.setHours(0, 0, 0, 0);
        const calendarEnd = new Date(lastCalendarDay);
        calendarEnd.setHours(23, 59, 59, 999);
        
        const eventStart = new Date(eventStartDate);
        eventStart.setHours(0, 0, 0, 0);
        const eventEnd = new Date(eventEndDate);
        eventEnd.setHours(23, 59, 59, 999);
        
        // Check for intersection: event overlaps with calendar view
        const hasIntersection = eventStart <= calendarEnd && eventEnd >= calendarStart;
        
        if (hasIntersection) {
          // Find all days this event spans within the current calendar view
          const eventDays: number[] = [];
          for (let i = 0; i < days.length; i++) {
            const currentDay = days[i];
            const currentDayStart = new Date(currentDay);
            currentDayStart.setHours(0, 0, 0, 0);
            
            if (currentDayStart >= eventStart && currentDayStart <= eventEnd) {
              eventDays.push(i);
            }
          }
          
          if (eventDays.length === 0) return;
          
          // Group days by week rows and create segments
          const weekSegments = new Map<number, number[]>();
          eventDays.forEach(dayIdx => {
            const weekRow = Math.floor(dayIdx / 7);
            if (!weekSegments.has(weekRow)) {
              weekSegments.set(weekRow, []);
            }
            weekSegments.get(weekRow)!.push(dayIdx);
          });
          
                      // Create segments for each week
            let segmentIndex = 0;
            weekSegments.forEach((dayIndices, weekRow) => {
              const sortedDays = dayIndices.sort((a, b) => a - b);
              const startCol = sortedDays[0] % 7;
              const endCol = sortedDays[sortedDays.length - 1] % 7;
              
              // For single-day events, mark as both start and end
              let isAbsoluteStart = true;
              let isAbsoluteEnd = true;
              
              // For multi-day events, determine if this segment is the absolute start/end
              if (spanDays > 1) {
                const firstDayInCalendar = days[sortedDays[0]];
                const lastDayInCalendar = days[sortedDays[sortedDays.length - 1]];
                
                isAbsoluteStart = new Date(firstDayInCalendar).setHours(0,0,0,0) === eventStart.getTime();
                isAbsoluteEnd = new Date(lastDayInCalendar).setHours(0,0,0,0) === eventEnd.getTime();
              }
              
              eventSegments.push({
                event,
                rowIndex: weekRow,
                startCol,
                endCol,
                isStart: isAbsoluteStart,
                isEnd: isAbsoluteEnd,
                segmentIndex
              });
              segmentIndex++;
            });
        }
      }
    });

    // Sort segments by row, then by start column, then by event start date
    eventSegments.sort((a, b) => {
      if (a.rowIndex !== b.rowIndex) return a.rowIndex - b.rowIndex;
      if (a.startCol !== b.startCol) return a.startCol - b.startCol;
      return new Date(a.event.date).getTime() - new Date(b.event.date).getTime();
    });

    // Enhanced lane management with day-specific tracking
    const occupiedLanes: { [dayKey: string]: number[] } = {}; // Track occupied lanes per day
    const hiddenEventsCount: { [dayKey: string]: number } = {}; // Track hidden events per day
    const maxLanesPerDay = 4; // Reasonable limit to prevent events going off-screen
    const actualMaxDisplayed = 3; // Show only 3 events, reserve 4th lane for "+ x more"

    // First pass: determine which events are visible and count hidden ones
    const visibleSegments: Array<typeof eventSegments[0] & { shouldShow: boolean }> = [];
    
    eventSegments.forEach((segment) => {
      const { rowIndex, startCol, endCol } = segment;
      const isSingleDay = getEventSpanDays(segment.event) === 1;
      
      let shouldShow = true;
      
      if (isSingleDay) {
        const dayKey = `${rowIndex}-${startCol}`;
        if (!occupiedLanes[dayKey]) {
          occupiedLanes[dayKey] = [];
          hiddenEventsCount[dayKey] = 0;
        }
        
        if (occupiedLanes[dayKey].length >= actualMaxDisplayed) {
          shouldShow = false;
          hiddenEventsCount[dayKey]++;
        } else {
          occupiedLanes[dayKey].push(occupiedLanes[dayKey].length);
        }
      } else {
        // For multi-day events, check if they can fit in all spanned days
        let canFit = true;
        for (let col = startCol; col <= endCol; col++) {
          const dayKey = `${rowIndex}-${col}`;
          if (!occupiedLanes[dayKey]) {
            occupiedLanes[dayKey] = [];
            hiddenEventsCount[dayKey] = 0;
          }
          if (occupiedLanes[dayKey].length >= actualMaxDisplayed) {
            canFit = false;
            break;
          }
        }
        
        if (!canFit) {
          shouldShow = false;
          // Count as hidden for all days it spans
          for (let col = startCol; col <= endCol; col++) {
            const dayKey = `${rowIndex}-${col}`;
            hiddenEventsCount[dayKey]++;
          }
        } else {
          // Reserve lanes for all days it spans
          for (let col = startCol; col <= endCol; col++) {
            const dayKey = `${rowIndex}-${col}`;
            occupiedLanes[dayKey].push(occupiedLanes[dayKey].length);
          }
        }
      }
      
      visibleSegments.push({ ...segment, shouldShow });
    });

    // Render visible events and "+ x more" indicators
    const renderedElements: React.ReactElement[] = [];
    
    // Reset occupiedLanes for actual rendering
    const renderOccupiedLanes: { [dayKey: string]: number[] } = {};
    
    visibleSegments.forEach((segment) => {
      if (!segment.shouldShow) return;
      
      const { event, rowIndex, startCol, endCol, isStart, isEnd, segmentIndex } = segment;
      const isPast = isPastEvent(event);
      const spanCols = endCol - startCol + 1;
      const isSingleDay = getEventSpanDays(event) === 1;
      
      let laneIndex = 0;
      
      if (isSingleDay) {
        // For single-day events, use day-specific lane tracking
        const dayKey = `${rowIndex}-${startCol}`;
        
        if (!renderOccupiedLanes[dayKey]) {
          renderOccupiedLanes[dayKey] = [];
        }
        
        // Find the first available lane for this specific day
        while (renderOccupiedLanes[dayKey].includes(laneIndex) && laneIndex < actualMaxDisplayed) {
          laneIndex++;
        }
        
        // Mark this lane as occupied for this day
        if (laneIndex < actualMaxDisplayed) {
          renderOccupiedLanes[dayKey].push(laneIndex);
        }
      } else {
        // For multi-day events, check across all days they span
        let foundLane = false;
        
        while (!foundLane && laneIndex < actualMaxDisplayed) {
          let laneAvailable = true;
          
          // Check if this lane is available across all days this event spans
          for (let col = startCol; col <= endCol; col++) {
            const dayKey = `${rowIndex}-${col}`;
            if (!renderOccupiedLanes[dayKey]) {
              renderOccupiedLanes[dayKey] = [];
            }
            
            if (renderOccupiedLanes[dayKey].includes(laneIndex)) {
              laneAvailable = false;
              break;
            }
          }
          
          if (laneAvailable) {
            // Mark this lane as occupied across all days this event spans
            for (let col = startCol; col <= endCol; col++) {
              const dayKey = `${rowIndex}-${col}`;
              renderOccupiedLanes[dayKey].push(laneIndex);
            }
            foundLane = true;
          } else {
            laneIndex++;
          }
        }
      }
      
      // Safety check: ensure lane index is within bounds
      if (laneIndex >= actualMaxDisplayed) {
        laneIndex = actualMaxDisplayed - 1; // Cap at maximum to prevent off-screen rendering
      }
      
      // Calculate position based on grid layout
      const cellWidth = `calc((100% - 48px) / 7)`; // Account for 6 gaps of 8px each
      const cellHeight = 180; // Min height of calendar day (updated to match CalendarDay minHeight)
      const gapSize = 8; // gap: 1 = 8px in Material-UI
      
      // Calculate positioning with special handling for single-day events
      const leftPadding = isSingleDay ? 6 : 0; // Increased padding for single-day events
      const rightPadding = isSingleDay ? 6 : 0;
      
      const leftPosition = `calc(${startCol} * ${cellWidth} + ${startCol * gapSize}px + ${leftPadding}px)`;
      
      // For single-day events, position them within their day cell with some padding
      const baseTopOffset = rowIndex * (cellHeight + gapSize) + 30; // 30px for date number
      const laneSpacing = 35; // Increased spacing between events for better visual separation
      const laneOffset = laneIndex * laneSpacing;
      
      // Add extra offset for single-day events to ensure they don't overlap with multi-day events
      const singleDayOffset = isSingleDay ? 5 : 0;
      const topPosition = `${baseTopOffset + laneOffset + singleDayOffset}px`;
      
      const width = isSingleDay ? 
        `calc(${spanCols} * ${cellWidth} + ${(spanCols - 1) * gapSize}px - ${leftPadding + rightPadding}px)` :
        `calc(${spanCols} * ${cellWidth} + ${(spanCols - 1) * gapSize}px)`;

      // Determine border radius based on segment position
      let borderRadius = '4px';
      
      if (isSingleDay || (isStart && isEnd)) {
        borderRadius = '4px'; // Single-day events or complete single segments
      } else if (isStart) {
        borderRadius = '4px 0 0 4px'; // Start segment of multi-day event
      } else if (isEnd) {
        borderRadius = '0 4px 4px 0'; // End segment of multi-day event
      } else {
        borderRadius = '0'; // Middle segment of multi-day event
      }

      renderedElements.push(
        <Box
          key={`${event.id}-${rowIndex}-${startCol}-${segmentIndex}`}
          onClick={(e) => {
            e.stopPropagation();
            handleEventClick(event);
          }}
          sx={{
            position: 'absolute',
            left: leftPosition,
            top: topPosition,
            width: width,
            height: 22, // Slightly increased height for better readability
             backgroundColor: isPast ? '#666666' : '#6a0d6a',
             color: 'white',
             borderRadius: borderRadius,
             padding: '0 8px',
             margin: '1px 0', // Add small margin for visual separation
             display: 'flex',
             alignItems: 'center',
             cursor: 'pointer',
             fontSize: '0.7rem',
             fontWeight: 'bold',
             zIndex: 25 + laneIndex,
             opacity: isPast ? 0.6 : 1,
             // Add visual indicators for continuation
             background: isPast ? '#666666' : '#6a0d6a',
            // Add subtle border for middle segments (only for multi-day events)
            ...(!isSingleDay && !isStart && {
              borderLeft: '2px dashed rgba(255,255,255,0.3)',
            }),
            ...(!isSingleDay && !isEnd && {
              borderRight: '2px dashed rgba(255,255,255,0.3)',
            }),
             '&:hover': {
               background: isPast ? '#555555' : '#6a0d6a',
               transform: 'translateY(-1px)',
               boxShadow: '0 2px 8px rgba(139, 92, 246, 0.4)',
             },
            transition: 'all 0.2s ease',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {/* Show RSVP star on every segment */}
            {event.rsvp === 'attending' && (
              <StarIcon sx={{ fontSize: 12, color: '#ffd700' }} />
            )}
            <Typography variant="caption" sx={{ 
              fontWeight: 'bold',
              fontSize: '0.7rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100%',
              flex: 1
            }}>
              {event.title}
              {/* Show day count on every segment */}
              <span style={{ fontSize: '0.6rem', opacity: 0.8, marginLeft: '4px' }}>
                ({getEventSpanDays(event)} days)
              </span>
            </Typography>
          </Box>
        </Box>
      );
    });
    
    // Add "+ x more" indicators for days with hidden events
    Object.keys(hiddenEventsCount).forEach((dayKey) => {
      const hiddenCount = hiddenEventsCount[dayKey];
      if (hiddenCount > 0) {
        const [rowIndex, startCol] = dayKey.split('-').map(Number);
        
        // Calculate position for the "+ x more" indicator
        const cellWidth = `calc((100% - 48px) / 7)`;
        const cellHeight = 180;
        const gapSize = 8;
        
        const leftPosition = `calc(${startCol} * ${cellWidth} + ${startCol * gapSize}px + 6px)`;
        const baseTopOffset = rowIndex * (cellHeight + gapSize) + 30;
        const laneSpacing = 35;
        const laneOffset = actualMaxDisplayed * laneSpacing; // Use the 4th lane (index 3)
        const topPosition = `${baseTopOffset + laneOffset + 5}px`;
        const width = `calc(${cellWidth} - 12px)`;
        
        renderedElements.push(
          <Box
            key={`more-${dayKey}`}
            onClick={(e) => {
              e.stopPropagation();
              // Find the first day of this row and expand it to show all events
              const dayIndex = rowIndex * 7 + startCol;
              if (dayIndex < days.length) {
                handleDayClick(days[dayIndex], []);
              }
            }}
            sx={{
              position: 'absolute',
              left: leftPosition,
              top: topPosition,
              width: width,
              height: 22,
              backgroundColor: '#404040',
              color: '#ffffff',
              borderRadius: '4px',
              padding: '0 8px',
              margin: '1px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '0.6rem',
              fontWeight: 'bold',
              zIndex: 30,
              border: '1px dashed #666666',
              '&:hover': {
                backgroundColor: '#555555',
                borderColor: '#888888',
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.2s ease',
            }}
          >
            + {hiddenCount} more
          </Box>
        );
      }
    });
    
    return renderedElements;
  };

  return (
    <Box sx={{ 
      p: { xs: 2, md: 4 }, 
      height: '100%', 
      backgroundColor: '#1a1a1a',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 3
      }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', color: '#ffffff' }}>
          EVENTS
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            onClick={() => setMyEventsModalOpen(true)}
            sx={{ 
              color: '#ffffff', 
              borderColor: '#404040',
              backgroundColor: '#2d2d2d',
              '&:hover': {
                borderColor: '#666666',
                backgroundColor: '#3a3a3a'
              }
            }}
          >
            My Events
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateEvent}
            startIcon={<AddIcon />}
            sx={{ 
              backgroundColor: '#4c064c',
              '&:hover': {
                backgroundColor: '#6a0d6a'
              }
            }}
          >
            Create an Event
          </Button>
        </Box>
      </Box>

      {/* Calendar Navigation */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
        {/* Today Button */}
        <Button
          variant="outlined"
          onClick={() => setCurrentDate(new Date())}
          sx={{
            borderColor: '#404040',
            color: '#ffffff',
            backgroundColor: '#2d2d2d',
            textTransform: 'none',
            fontWeight: 'bold',
            px: 2,
            py: 1,
            borderRadius: 2,
            marginRight: '10px !important',
            '&:hover': {
              borderColor: '#666666',
              backgroundColor: '#3a3a3a',
            },
          }}
        >
          Today
        </Button>

        {/* Month Navigation */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
         <IconButton onClick={handlePreviousMonth} sx={{ color: '#ffffff' }}>
           <ChevronLeftIcon />
         </IconButton>
           
           <Box sx={{ mx: 3, textAlign: 'center' }}>
             <Typography 
               variant="h5" 
               onClick={handleDatePickerOpen}
               sx={{ 
                 fontWeight: 'bold',
                 color: '#ffffff',
                 fontSize: '1.5rem',
                 letterSpacing: '0.5px',
                 cursor: 'pointer',
                 padding: '8px 16px',
                 borderRadius: 2,
                 '&:hover': {
                   backgroundColor: 'rgba(255, 255, 255, 0.1)',
                   color: '#ffffff',
                 },
                 transition: 'all 0.2s ease',
               }}
             >
               {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
         </Typography>
           </Box>
           
         <IconButton onClick={handleNextMonth} sx={{ color: '#ffffff' }}>
           <ChevronRightIcon />
         </IconButton>
        </Box>
      </Box>

      {/* Calendar Grid */}
      <Paper elevation={0} sx={{ 
        p: 3, 
        backgroundColor: '#2d2d2d', 
        borderRadius: 3,
        border: '1px solid #404040',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
        overflow: 'visible',
      }}>
        {/* Week Days Header */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', mb: 2 }}>
          {weekDays.map((day) => (
            <Box key={day} sx={{ 
              p: 1.5, 
              textAlign: 'center', 
              fontWeight: 'bold',
              color: '#ffffff',
              fontSize: '0.875rem',
              backgroundColor: '#2d2d2d',
              borderRadius: 2,
              mx: 0.5,
              border: '1px solid #404040',
            }}>
              {day}
            </Box>
          ))}
        </Box>

        {/* Calendar Container with overlay for multi-day events */}
        <Box sx={{ position: 'relative', overflow: 'visible' }}>
          {/* Calendar Days Grid */}
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(7, 1fr)', 
            gap: 1,
            overflow: 'visible',
            position: 'relative',
            // Ensure child elements can overflow properly
            '& > *': {
              overflow: 'visible',
            }
          }}>
          {days.map((day, index) => {
            const dayEvents = getEventsForDate(day);
            const isCurrentMonthDay = isCurrentMonth(day);
            const isTodayDate = isToday(day);
            const isExpanded = expandedDate && 
              expandedDate.getDate() === day.getDate() && 
              expandedDate.getMonth() === day.getMonth() && 
              expandedDate.getFullYear() === day.getFullYear();

            return (
              <CalendarDay
                key={index}
                className={`${!isCurrentMonthDay ? 'other-month' : ''} ${isTodayDate ? 'today' : ''}`}
                onClick={() => handleDayClick(day, dayEvents)}
                sx={{
                  cursor: dayEvents.length > 0 ? 'pointer' : 'default',
                  '&:hover': dayEvents.length > 0 && !isExpanded ? {
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  } : {},
                  transition: 'background-color 0.2s ease',
                  position: 'relative',
                  zIndex: isExpanded ? 9998 : 1,
                }}
              >
                 <Box sx={{ 
                   textAlign: 'center', 
                   mb: 1,
                   fontWeight: isTodayDate ? 'bold' : 'normal',
                   color: isTodayDate ? '#ffffff' : isCurrentMonthDay ? '#ffffff' : '#666666',
                   fontSize: '0.9rem',
                 }}>
                  {day.getDate()}
                </Box>
                
                {!isExpanded ? (
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: 0.5, 
                  position: 'relative',
                  overflow: 'visible',
                  zIndex: 1,
                  // Allow events to span beyond this cell
                  width: '100%',
                  height: 'auto',
                }}>
                    {/* All events now rendered in overlay system - no individual tile rendering needed */}
                  </Box>
                ) : (
                  // Expanded view showing all events
                   <Box sx={{
                     position: 'absolute',
                     top: 0,
                     left: 0,
                     right: 0,
                     backgroundColor: '#2d2d2d',
                     borderRadius: 2,
                     boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                     padding: 2,
                     zIndex: 9999,
                     minWidth: '280px',
                     border: '1px solid #404040',
                     overflow: 'visible',
                   }}>
                    {/* Close Button */}
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedDate(null);
                      }}
                      sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: '#666',
                        padding: '4px',
                        '&:hover': {
                          backgroundColor: '#f0f0f0',
                        },
                      }}
                    >
                      <CloseIcon sx={{ fontSize: 16 }} />
                    </IconButton>

                     {/* Date Header */}
                     <Box sx={{ textAlign: 'center', mb: 2 }}>
                       <Typography variant="h6" sx={{ 
                         color: '#cccccc', 
                         fontSize: '0.8rem',
                         fontWeight: 'bold',
                         letterSpacing: '0.5px',
                         textTransform: 'uppercase'
                       }}>
                         {day.toLocaleDateString('en-US', { weekday: 'short' })}
                       </Typography>
                       <Typography variant="h3" sx={{ 
                         color: '#ffffff',
                         fontWeight: 'bold',
                         fontSize: '2rem',
                         lineHeight: 1,
                         mt: 0.5
                       }}>
                         {day.getDate()}
                       </Typography>
                     </Box>

                    {/* Events List */}
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: 1,
                      overflow: 'visible'
                    }}>
                      {getAllEventsForDate(day).map((event, eventIndex) => {
                        const isStart = isEventStartDate(event, day);
                        const isEnd = isEventEndDate(event, day);
                        const isMiddle = isEventMiddleDate(event, day);
                        const isMultiDay = getEventSpanDays(event) > 1;
                        
                        return (
                          <Box
                            key={event.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedDate(null);
                              handleEventClick(event);
                             }}
                             sx={{
                               backgroundColor: '#4c064c',
                               color: 'white',
                               padding: isStart || !isMultiDay ? '10px 12px' : isEnd ? '10px 16px 10px 14px' : '10px 14px',
                              cursor: 'pointer',
                              position: 'relative',
                              overflow: 'hidden',
                              // Create arrow shapes using clip-path
                              clipPath: isMultiDay ? (
                                isStart && !isEnd ? 'polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)' :
                                isEnd && !isStart ? 'polygon(10px 0, 100% 0, 100% 100%, 10px 100%, 0 50%)' :
                                isMiddle ? 'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)' :
                                'none'
                              ) : 'none',
                              borderRadius: !isMultiDay ? 2 : 'none',
                              // Add subtle border for arrow definition
                              '&::before': isMultiDay ? {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                background: 'rgba(255,255,255,0.1)',
                                clipPath: 'inherit',
                                pointerEvents: 'none',
                              } : {},
                               '&:hover': {
                                 backgroundColor: '#6a0d6a',
                                 transform: 'translateY(-1px)',
                               },
                              transition: 'all 0.2s ease',
                            }}
                          >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {event.rsvp === 'attending' && (
                              <StarIcon sx={{ fontSize: 14, color: '#ffd700' }} />
                            )}
                            <Typography variant="body2" sx={{ 
                              fontWeight: 'bold',
                              fontSize: '0.85rem'
                            }}>
                              {event.title}
                              {isMultiDay && (
                                <Typography component="span" sx={{ 
                                  fontSize: '0.7rem', 
                                  opacity: 0.8, 
                                  marginLeft: '6px',
                                  fontWeight: 'normal'
                                }}>
                                  {isStart && !isEnd && '(continues →)'}
                                  {isMiddle && '(← continues →)'}
                                  {isEnd && !isStart && '(← ends)'}
                                </Typography>
                              )}
                            </Typography>
                          </Box>
                          
                          {event.date && (
                            <Typography variant="caption" sx={{ 
                              color: 'rgba(255,255,255,0.8)',
                              fontSize: '0.75rem',
                              display: 'block',
                              mt: 0.5
                            }}>
                              {(() => {
                                const isStart = isEventStartDate(event, day);
                                const isEnd = isEventEndDate(event, day);
                                const isMiddle = isEventMiddleDate(event, day);
                                const spanDays = getEventSpanDays(event);
                                const isMultiDay = spanDays > 1;
                                
                                if (isMultiDay) {
                                  if (isStart && !isEnd) {
                                    return `Starts: ${event.date.toLocaleTimeString('en-US', { 
                                      hour: '2-digit', 
                                      minute: '2-digit',
                                      hour12: true 
                                    })} (${spanDays} days)`;
                                  } else if (isMiddle) {
                                    const dayNumber = Math.ceil((day.getTime() - new Date(event.date).setHours(0,0,0,0)) / (1000 * 60 * 60 * 24)) + 1;
                                    return `Continues (Day ${dayNumber} of ${spanDays})`;
                                  } else if (isEnd && !isStart) {
                                    return `Ends: ${event.endDate ? new Date(event.endDate).toLocaleTimeString('en-US', { 
                                      hour: '2-digit', 
                                      minute: '2-digit',
                                      hour12: true 
                                    }) : 'All day'}`;
                                  }
                                }
                                
                                // Single day or same-day multi-day event
                                let timeStr = event.date.toLocaleTimeString('en-US', { 
                                  hour: '2-digit', 
                                  minute: '2-digit',
                                  hour12: true 
                                });
                                
                                if (event.endDate && isStart && isEnd) {
                                  timeStr += ` - ${event.endDate.toLocaleTimeString('en-US', { 
                                    hour: '2-digit', 
                                    minute: '2-digit',
                                    hour12: true 
                                  })}`;
                                }
                                
                                return timeStr;
                              })()}
                            </Typography>
                          )}
                        </Box>
                          );
                        })}
                      </Box>
                  </Box>
                )}
              </CalendarDay>
            );
          })}
          </Box>

          {/* All Events Overlay - Unified rendering for single-day and multi-day events */}
          <Box sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'none',
            zIndex: 20,
            '& > *': {
              pointerEvents: 'auto',
            }
          }}>
            {/* All events will be rendered here with proper lane management */}
            {renderAllEventsOverlay()}
          </Box>
        </Box>
      </Paper>

      {/* Event Create Modal */}
      <EventCreateModal
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingEvent(null); // Clear editing state when modal closes
        }}
        onSubmit={handleEventSubmit}
        editingEvent={editingEvent}
      />

      {/* Event Detail Modal */}
      <EventDetailModal
        open={isDetailModalOpen}
        onClose={handleCloseDetailModal}
        event={selectedEvent}
        onRsvpUpdate={handleRsvpUpdate}
        currentUser={currentUser}
        onEdit={handleEditEvent}
        onDelete={handleDeleteEvent}
        isPastEvent={selectedEvent ? isPastEvent(selectedEvent) : false}
      />



      {/* My Events Modal */}
      <Dialog
        open={myEventsModalOpen}
        onClose={() => setMyEventsModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: '#1a1a1a',
            border: '1px solid #404040',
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
            <EventIcon />
          </Box>
          My Events
        </DialogTitle>
        <DialogContent sx={{ p: 3, backgroundColor: '#1a1a1a' }}>
          {getMyEvents().length === 0 ? (
             <Box sx={{ textAlign: 'center', py: 8 }}>
               <Typography variant="h6" sx={{ color: '#cccccc', mb: 2 }}>
                 You haven't created any events yet
               </Typography>
               <Typography variant="body2" sx={{ color: '#999999', mb: 3 }}>
                 Start creating events to build your community!
               </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setMyEventsModalOpen(false);
                  handleCreateEvent();
                }}
                sx={{ 
                  backgroundColor: '#4c064c',
                  '&:hover': { backgroundColor: '#6a0d6a' },
                  textTransform: 'none',
                  fontWeight: 'bold',
                }}
              >
                Create Your First Event
              </Button>
            </Box>
          ) : (
            <List sx={{ width: '100%' }}>
              {getMyEvents().map((event, index) => {
                const isPast = isPastEvent(event);
                return (
                  <React.Fragment key={event.id}>
                    <ListItem
                      sx={{
                        borderRadius: 2,
                        mb: 1,
                         backgroundColor: isPast ? '#2a2a2a' : '#3a3a3a',
                         border: `1px solid ${isPast ? '#404040' : 'rgba(107, 70, 193, 0.2)'}`,
                        cursor: 'pointer',
                        opacity: isPast ? 0.7 : 1,
                        '&:hover': {
                          backgroundColor: isPast ? '#333333' : 'rgba(107, 70, 193, 0.1)',
                          transform: 'translateY(-1px)',
                          boxShadow: '0 4px 12px rgba(107, 70, 193, 0.2)',
                        },
                        transition: 'all 0.2s ease',
                      }}
                      onClick={() => {
                        setMyEventsModalOpen(false);
                        setReturnToMyEvents(true);
                        handleEventClick(event);
                      }}
                    >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Box sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        backgroundColor: '#4c064c',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                      }}>
                        <EventIcon />
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          {event.rsvp === 'attending' && (
                            <StarIcon sx={{ fontSize: 16, color: '#ffd700' }} />
                          )}
                           <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#4c064c' }}>
                            {event.title}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ color: '#cccccc', mb: 0.5 }}>
                          {event.date.toLocaleDateString('en-US', { 
                            weekday: 'long',
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric'
                          })} • {event.date.toLocaleTimeString('en-US', { 
                            hour: '2-digit', 
                            minute: '2-digit',
                            hour12: true 
                          })}
                          {event.endDate && (
                            <> - {event.endDate.toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit',
                              hour12: true 
                            })}</>
                          )}
                        </Typography>
                        {event.endDate && event.endDate.toDateString() !== event.date.toDateString() && (
                          <Typography variant="body2" sx={{ color: '#999999', mb: 0.5, fontSize: '0.8rem' }}>
                            Ends: {event.endDate.toLocaleDateString('en-US', { 
                              weekday: 'long',
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric'
                            })}
                          </Typography>
                        )}
                        <Typography variant="body2" sx={{ color: '#cccccc' }}>
                          📍 {event.location}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
                        <Chip 
                          label={event.type || 'Event'} 
                          size="small" 
                           sx={{ 
                             backgroundColor: isPast ? '#404040' : 'rgba(139, 92, 246, 0.2)', 
                             color: isPast ? '#cccccc' : '#4c064c',
                            fontWeight: 'bold',
                          }} 
                        />
                        {isPast && (
                          <Chip 
                            label="Past Event" 
                            size="small" 
                            sx={{ 
                              backgroundColor: '#ffebee', 
                              color: '#d32f2f',
                              fontWeight: 'bold',
                              fontSize: '0.7rem',
                            }} 
                          />
                        )}
                         <Typography variant="caption" sx={{ color: '#999999' }}>
                           Created by you
                         </Typography>
                      </Box>
                    </Box>
                  </ListItem>
                  {index < getMyEvents().length - 1 && <Divider />}
                </React.Fragment>
                );
              })}
            </List>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => setMyEventsModalOpen(false)}
            variant="outlined"
            sx={{ 
              borderColor: '#666',
              color: '#666',
              textTransform: 'none',
              fontWeight: 'bold',
              px: 3
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCancelDelete}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: '#1a1a1a',
            border: '1px solid #404040',
            borderRadius: 2,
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
            <DeleteIcon />
          </Box>
          Delete Event
        </DialogTitle>
        <DialogContent sx={{ pt: 3, pb: 2, backgroundColor: '#1a1a1a' }}>
          <DialogContentText sx={{ fontSize: '1rem', color: '#ffffff', mb: 2 }}>
            Are you sure you want to delete this event? This action cannot be undone.
          </DialogContentText>
          {eventToDelete && (
            <Box sx={{ 
              backgroundColor: '#2d2d2d', 
              border: '1px solid #404040',
              borderRadius: 2, 
              p: 2,
              mt: 2
            }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#ffffff', mb: 1 }}>
                Event Details:
              </Typography>
              <Typography variant="body2" sx={{ color: '#a0a0a0', mb: 0.5 }}>
                <strong>Title:</strong> {eventToDelete.title}
              </Typography>
              <Typography variant="body2" sx={{ color: '#a0a0a0', mb: 0.5 }}>
                <strong>Date:</strong> {eventToDelete.date.toLocaleDateString('en-US', { 
                  weekday: 'long',
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric'
                })}
              </Typography>
              <Typography variant="body2" sx={{ color: '#a0a0a0' }}>
                <strong>Location:</strong> {eventToDelete.location}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2, backgroundColor: '#1a1a1a' }}>
          <Button
            onClick={handleCancelDelete}
            variant="outlined"
            sx={{ 
              borderColor: '#404040',
              color: '#ffffff',
              backgroundColor: '#2d2d2d',
              textTransform: 'none',
              fontWeight: 'bold',
              px: 3,
              '&:hover': {
                borderColor: '#666666',
                backgroundColor: '#3a3a3a'
              }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            sx={{ 
              backgroundColor: '#d32f2f',
              color: 'white',
              textTransform: 'none',
              fontWeight: 'bold',
              px: 3,
              '&:hover': {
                backgroundColor: '#b71c1c',
              }
            }}
          >
            Delete Event
          </Button>
                </DialogActions>
      </Dialog>

      {/* Date Picker Popover */}
      <Popover
        open={Boolean(datePickerAnchor)}
        anchorEl={datePickerAnchor}
        onClose={handleDatePickerClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        PaperProps={{
          sx: {
            backgroundColor: '#1a1a1a',
            border: '1px solid #404040',
            borderRadius: 2,
            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
            mt: 1,
          }
        }}
      >
        <Box sx={{ p: 2, minWidth: 300, backgroundColor: '#1a1a1a' }}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            {/* Custom Year/Month Picker */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Year/Month Toggle Buttons */}
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                <Button
                  variant={pickerView === 'year' ? 'contained' : 'outlined'}
                  onClick={() => setPickerView('year')}
                  size="small"
                  sx={{
                    backgroundColor: pickerView === 'year' ? '#4c064c' : 'transparent',
                    borderColor: '#4c064c',
                    color: pickerView === 'year' ? 'white' : '#4c064c',
                    '&:hover': {
                      backgroundColor: pickerView === 'year' ? '#6a0d6a' : '#f3e6f7',
                    },
                  }}
                >
                  Year
                </Button>
                <Button
                  variant={pickerView === 'month' ? 'contained' : 'outlined'}
                  onClick={() => setPickerView('month')}
                  size="small"
                  sx={{
                    backgroundColor: pickerView === 'month' ? '#4c064c' : 'transparent',
                    borderColor: '#4c064c',
                    color: pickerView === 'month' ? 'white' : '#4c064c',
                    '&:hover': {
                      backgroundColor: pickerView === 'month' ? '#6a0d6a' : '#f3e6f7',
                    },
                  }}
                >
                  Month
                </Button>
              </Box>

              {/* Year Picker */}
              {pickerView === 'year' && (
                <YearCalendar
                  value={currentDate}
                   onChange={(newDate) => {
                     if (newDate) {
                       setCurrentDate(newDate instanceof Date ? newDate : new Date(newDate.toDate()));
                       setPickerView('month'); // Auto-switch to month after selecting year
                     }
                   }}
                  sx={{
                    '& .MuiYearCalendar-root': {
                      width: '100%',
                    },
                    '& .PrivatePickersYear-yearButton': {
                      '&.Mui-selected': {
                        backgroundColor: '#4c064c',
                        '&:hover': {
                          backgroundColor: '#6a0d6a',
                        },
                      },
                    },
                  }}
                />
              )}

              {/* Month Picker */}
              {pickerView === 'month' && (
                <MonthCalendar
                  value={currentDate}
                   onChange={(newDate) => {
                     if (newDate) {
                       setCurrentDate(newDate instanceof Date ? newDate : new Date(newDate.toDate()));
                       handleDatePickerClose(); // Close after selecting month
                     }
                   }}
                  sx={{
                    '& .MuiMonthCalendar-root': {
                      width: '100%',
                    },
                    '& .PrivatePickersMonth-monthButton': {
                      '&.Mui-selected': {
                        backgroundColor: '#4c064c',
                        '&:hover': {
                          backgroundColor: '#6a0d6a',
                        },
                      },
                    },
                  }}
                />
              )}
            </Box>
          </LocalizationProvider>
        </Box>
      </Popover>


    </Box>
  );
};

export default EventsPage; 