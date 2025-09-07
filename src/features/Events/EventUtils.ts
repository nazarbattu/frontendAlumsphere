import { Event, CalendarEvent, EventFilters } from './EventTypes';

export const generateMockEvents = (): Event[] => {
  const now = new Date();
  const events: Event[] = [
    {
      id: '1',
      title: 'Y-08 Batch Reunion',
      type: 'Batch Reunion',
      date: new Date(2025, 7, 4), // August 4, 2025
      time: '6:00 PM - 11:00 PM',
      location: 'Grand Hotel Ballroom',
      attendees: 45,
      maxAttendees: 80,
      description: 'Annual reunion for the Y-08 batch. Come reconnect with your batchmates!',
      isRegistered: false,
      isFavorite: true,
      organizer: 'Y-08 Alumni Committee',
      tags: ['reunion', 'networking', 'social'],
      registrationDeadline: new Date(2025, 7, 1),
      price: 50,
      currency: 'USD'
    },
    {
      id: '2',
      title: 'Y-21 Batch Meetup',
      type: 'Batch Reunion',
      date: new Date(2025, 7, 7), // August 7, 2025
      time: '2:00 PM - 6:00 PM',
      location: 'Campus Auditorium',
      attendees: 28,
      maxAttendees: 50,
      description: 'First official meetup for the Y-21 batch graduates.',
      isRegistered: true,
      isFavorite: false,
      organizer: 'Y-21 Alumni Association',
      tags: ['reunion', 'new-graduates'],
      price: 25,
      currency: 'USD'
    },
    {
      id: '3',
      title: 'Tech Industry Panel Discussion',
      type: 'Panel',
      date: new Date(2025, 8, 10), // September 10, 2025
      time: '3:00 PM - 5:00 PM',
      location: 'Virtual Event',
      attendees: 120,
      maxAttendees: 200,
      description: 'Join industry experts for an insightful discussion on current tech trends.',
      isRegistered: false,
      isFavorite: false,
      organizer: 'Tech Alumni Network',
      tags: ['technology', 'panel', 'virtual'],
      price: 0,
      currency: 'USD'
    },
    {
      id: '4',
      title: 'Career Development Workshop',
      type: 'Workshop',
      date: new Date(2025, 7, 15), // August 15, 2025
      time: '10:00 AM - 12:00 PM',
      location: 'University Campus - Room 101',
      attendees: 35,
      maxAttendees: 50,
      description: 'Interactive session to develop practical career skills and knowledge.',
      isRegistered: false,
      isFavorite: true,
      organizer: 'Career Services',
      tags: ['career', 'workshop', 'skills'],
      price: 30,
      currency: 'USD'
    },
    {
      id: '5',
      title: 'Startup Pitch Competition',
      type: 'Competition',
      date: new Date(2025, 7, 20), // August 20, 2025
      time: '1:00 PM - 5:00 PM',
      location: 'Innovation Hub',
      attendees: 85,
      maxAttendees: 150,
      description: 'Exciting competitive event showcasing innovative startup ideas.',
      isRegistered: false,
      isFavorite: false,
      organizer: 'Entrepreneurship Club',
      tags: ['startup', 'competition', 'innovation'],
      price: 40,
      currency: 'USD'
    },
    {
      id: '6',
      title: 'Mentorship Program Launch',
      type: 'Program',
      date: new Date(2025, 7, 25), // August 25, 2025
      time: '3:00 PM - 4:30 PM',
      location: 'Online Platform',
      attendees: 65,
      maxAttendees: 100,
      description: 'Structured program designed to support your professional growth.',
      isRegistered: true,
      isFavorite: false,
      organizer: 'Alumni Mentorship Committee',
      tags: ['mentorship', 'program', 'professional-development'],
      price: 0,
      currency: 'USD'
    },
    {
      id: '7',
      title: 'Networking Mixer',
      type: 'Networking',
      date: new Date(2025, 7, 28), // August 28, 2025
      time: '6:30 PM - 9:30 PM',
      location: 'Downtown Conference Center',
      attendees: 90,
      maxAttendees: 120,
      description: 'Connect with fellow alumni in a relaxed social setting.',
      isRegistered: false,
      isFavorite: true,
      organizer: 'Alumni Relations',
      tags: ['networking', 'social', 'mixer'],
      price: 35,
      currency: 'USD'
    }
  ];

  return events;
};

// Calendar utility functions
export const getDaysInMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

export const getFirstDayOfMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
};

export const getLastDayOfMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDay();
};

export const getDaysInPreviousMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth(), 0).getDate();
};

export const isSameDay = (date1: Date, date2: Date): boolean => {
  return date1.getDate() === date2.getDate() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getFullYear() === date2.getFullYear();
};

export const isToday = (date: Date): boolean => {
  const today = new Date();
  return isSameDay(date, today);
};

export const isSameMonth = (date1: Date, date2: Date): boolean => {
  return date1.getMonth() === date2.getMonth() &&
         date1.getFullYear() === date2.getFullYear();
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

export const formatMonthYear = (date: Date): string => {
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long' 
  });
};

export const getEventsForDate = (events: Event[], date: Date): Event[] => {
  return events.filter(event => isSameDay(event.date, date));
};

export const getEventsForMonth = (events: Event[], date: Date): Event[] => {
  return events.filter(event => isSameMonth(event.date, date));
};

export const getEventColor = (type: string): string => {
  switch (type) {
    case 'Networking': return '#4caf50';
    case 'Panel': return '#2196f3';
    case 'Workshop': return '#ff9800';
    case 'Competition': return '#f44336';
    case 'Program': return '#9c27b0';
    case 'Batch Reunion': return '#e91e63';
    case 'Conference': return '#3f51b5';
    case 'Seminar': return '#00bcd4';
    default: return '#757575';
  }
};

export const getEventBgColor = (type: string): string => {
  switch (type) {
    case 'Networking': return '#e8f5e8';
    case 'Panel': return '#e3f2fd';
    case 'Workshop': return '#fff3e0';
    case 'Competition': return '#ffebee';
    case 'Program': return '#f3e5f5';
    case 'Batch Reunion': return '#fce4ec';
    case 'Conference': return '#e8eaf6';
    case 'Seminar': return '#e0f2f1';
    default: return '#f5f5f5';
  }
};

export const filterEvents = (events: Event[], filters: EventFilters): Event[] => {
  return events.filter(event => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = 
        event.title.toLowerCase().includes(searchLower) ||
        event.description?.toLowerCase().includes(searchLower) ||
        event.location.toLowerCase().includes(searchLower) ||
        event.organizer?.toLowerCase().includes(searchLower) ||
        event.tags?.some(tag => tag.toLowerCase().includes(searchLower));
      
      if (!matchesSearch) return false;
    }

    // Type filter
    if (filters.types.length > 0) {
      if (!filters.types.includes(event.type)) return false;
    }

    // Date range filter
    if (filters.dateRange) {
      const eventDate = event.date.getTime();
      const startDate = new Date(filters.dateRange.start).getTime();
      const endDate = new Date(filters.dateRange.end).getTime();
      
      if (eventDate < startDate || eventDate > endDate) return false;
    }

    // Location filter
    if (filters.location) {
      if (!event.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
    }

    return true;
  });
};

export const sortEvents = (events: Event[]): Event[] => {
  return [...events].sort((a, b) => {
    return a.date.getTime() - b.date.getTime();
  });
};

export const getEventPriority = (event: Event): 'high' | 'medium' | 'low' => {
  if (event.maxAttendees && event.attendees / event.maxAttendees > 0.8) return 'high';
  if (event.maxAttendees && event.attendees / event.maxAttendees > 0.5) return 'medium';
  return 'low';
};

export const formatTime = (time: string): string => {
  return time;
};

export const getRelativeDate = (date: Date): string => {
  const now = new Date();
  const diffTime = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays < 0) return `${Math.abs(diffDays)} days ago`;
  return `In ${diffDays} days`;
};
