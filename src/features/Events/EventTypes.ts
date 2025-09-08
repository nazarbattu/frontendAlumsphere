export interface Event {
  id: string;
  title: string;
  type: 'Networking' | 'Panel' | 'Workshop' | 'Competition' | 'Program' | 'Batch Reunion' | 'Conference' | 'Seminar';
  date: Date;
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
