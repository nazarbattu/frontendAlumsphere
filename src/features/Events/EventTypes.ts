import React from 'react';

export interface Event {
  id: string;
  title: string;
  type: 'Networking' | 'Panel' | 'Workshop' | 'Competition' | 'Program' | 'Batch Reunion' | 'Conference' | 'Seminar';
  date: Date;
  endDate?: Date;
  time: string;
  location: string;
  attendees: number;
  maxAttendees: number;
  description?: string;
  image?: string;
  isRegistered?: boolean;
  isFavorite?: boolean;
  organizer?: string;
  tags?: string[];
  registrationDeadline?: Date;
  price?: number;
  currency?: string;
  rsvp?: 'attending' | 'not_attending' | null;
  createdBy?: string; // Email or ID of the user who created the event
  hostedBy?: string;
  icon?: React.ReactElement;
}

// API Event structure matching backend response
export interface ApiEvent {
  id: string;
  title: string;
  startDate: string; // LocalDateTime from backend
  endDate: string; // LocalDateTime from backend
}

// My Events API response structure
export interface MyEvent {
  eventId: string;
  title: string;
  type: string;
  rsvpStatus: boolean;
  rsvpCount: number;
  attendeeCount: number;
  description: string;
  startDate: string; // LocalDateTime from backend
  endDate: string; // LocalDateTime from backend
  city: string;
  state: string;
  country: string;
  createdByName: string;
  createdById: number;
}

export interface MyEventsApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    events: MyEvent[];
  };
}

// Event Details API response structure
export interface EventDetails {
  eventId: string;
  title: string;
  type: string;
  rsvpStatus: boolean;
  rsvpCount: number;
  attendeeCount: number;
  description: string;
  startDate: string; // LocalDateTime from backend
  endDate: string; // LocalDateTime from backend
  city: string;
  state: string;
  country: string;
  createdByName: string;
  createdById: number;
}

export interface EventDetailsApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    event: EventDetails;
  };
}

// RSVP API request/response structures
export interface RsvpRequest {
  rsvp: boolean; // true for Yes, false for No
}

export interface RsvpApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: null;
}

// Delete Event API response structure
export interface DeleteEventApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: null;
}

export interface CalendarEvent extends Event {
  startDate: Date;
  endDate?: Date;
  isAllDay?: boolean;
}

export interface CreateEventRequest {
  title: string;
  type: string;
  date: string;
  time: string;
  location: string;
  maxAttendees: number;
  description?: string;
  organizer?: string;
  tags?: string[];
  registrationDeadline?: string;
  price?: number;
  currency?: string;
}

export interface EventFilters {
  search: string;
  types: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  location?: string;
}

export interface CalendarView {
  type: 'month' | 'week' | 'day';
  currentDate: Date;
}

export interface EventApiResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    events: ApiEvent[];
  };
}

export interface EventApiResponseWithPagination {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    events: Event[];
  };
  pagination: {
    total: number;
    pages: number;
    prev: number | null;
    next: number | null;
    paginationInfo: {
      limit: number;
      offset: number;
    };
  };
}

export interface EventApiError {
  statusCode: string;
  message: string;
  timestamp: string;
}
