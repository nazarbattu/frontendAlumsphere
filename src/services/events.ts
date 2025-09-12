import { EventApiResponse, EventApiError, ApiEvent, MyEventsApiResponse, MyEvent, EventDetailsApiResponse, EventDetails, RsvpRequest, RsvpApiResponse, DeleteEventApiResponse } from '../features/Events/EventTypes';

// Create Event API types
export type EventType = 
  | "ALUMNI_MEETUP"
  | "CAREER_FAIR" 
  | "NETWORKING_EVENT"
  | "WORKSHOP"
  | "CONFERENCE"
  | "SEMINAR"
  | "SOCIAL_EVENT"
  | "OTHER";

export type AttendeeType = "users" | "batches" | "userEmail";

export interface CreateEventRequest {
  title: string;                    // Required, max 255 chars
  type: EventType;                  // Required, enum
  startDate: string;                // Required, ISO 8601 format
  endDate?: string;                 // Optional, ISO 8601 format
  city?: string;                    // Optional, max 100 chars
  state?: string;                   // Optional, max 100 chars
  country?: string;                 // Optional, max 100 chars
  description?: string;             // Optional, max 1000 chars
  attendee?: {                      // Optional - if not provided, event is for creator only
    attendeeType: AttendeeType;     // Required if attendee provided
    attendeeList: string[];         // Required if attendee provided, min 1 item
  };
}

export interface CreateEventResponse {
  statusCode: string;
  message: string;
  timestamp: string;
  data: {
    event: {
      eventId: number;
      title: string;
      type: EventType;
      startDate: string;
      endDate?: string;
      city?: string;
      state?: string;
      country?: string;
      description?: string;
      attendeeCount: number;
      createdBy: string;
      createdAt: string;
    };
  };
}

const API_BASE_URL = '/api/proxy';

export interface GetEventsByMonthParams {
  month: number; // 1-12
  year: number; // 2020-2030
}

export interface GetEventsByMonthResponse {
  events: ApiEvent[];
}

export interface GetMyEventsParams {
  page?: number; // 0-based, default: 0
  size?: number; // max: 50, default: 10
}

export interface GetMyEventsResponse {
  events: MyEvent[];
}

export interface GetEventDetailsParams {
  eventId: string;
}

export interface GetEventDetailsResponse {
  event: EventDetails;
}

export interface UpdateEventRsvpParams {
  eventId: string;
  rsvp: boolean; // true for Yes, false for No
}

export interface UpdateEventRsvpResponse {
  success: boolean;
  message: string;
}

export interface DeleteEventParams {
  eventId: string;
}

export interface DeleteEventResponse {
  success: boolean;
  message: string;
}

// Helper function to handle 401 logout
const handleAuthError = () => {
  window.location.href = '/login';
};

export async function getEventsByMonth(params: GetEventsByMonthParams): Promise<GetEventsByMonthResponse> {
  try {
    const { month, year } = params;

    // Validate month and year
    if (month < 1 || month > 12) {
      throw new Error('Month must be between 1 and 12');
    }
    if (year < 2020 || year > 2030) {
      throw new Error('Year must be between 2020 and 2030');
    }

    const response = await fetch(`${API_BASE_URL}/events/month`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
      body: JSON.stringify({
        month,
        year
      }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid month or year parameters.');
      }
      if (response.status === 404) {
        throw new Error('Events not found for the specified month.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: EventApiResponse = await response.json();
    
    if (data.statusCode === '200') {
      return {
        events: data.data.events
      };
    } else {
      throw new Error(data.message || 'Failed to fetch events');
    }
  } catch (error) {
    console.error('Get events by month error:', error);
    throw error;
  }
}

export async function getMyEvents(params: GetMyEventsParams = {}): Promise<GetMyEventsResponse> {
  try {
    const { page = 0, size = 10 } = params;

    // Validate parameters
    if (page < 0) {
      throw new Error('Page must be 0 or greater');
    }
    if (size < 1 || size > 50) {
      throw new Error('Size must be between 1 and 50');
    }

    const response = await fetch(`${API_BASE_URL}/events/my-events?page=${page}&size=${size}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid page or size parameters.');
      }
      if (response.status === 404) {
        throw new Error('My events not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: MyEventsApiResponse = await response.json();
    
    if (data.statusCode === '200') {
      return {
        events: data.data.events
      };
    } else {
      throw new Error(data.message || 'Failed to fetch my events');
    }
  } catch (error) {
    console.error('Get my events error:', error);
    throw error;
  }
}

export async function getEventDetails(params: GetEventDetailsParams): Promise<GetEventDetailsResponse> {
  try {
    const { eventId } = params;

    // Validate eventId
    if (!eventId || String(eventId).trim() === '') {
      throw new Error('Event ID is required');
    }

    const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid event ID.');
      }
      if (response.status === 404) {
        throw new Error('Event not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: EventDetailsApiResponse = await response.json();
    
    if (data.statusCode === '200') {
      return {
        event: data.data.event
      };
    } else {
      throw new Error(data.message || 'Failed to fetch event details');
    }
  } catch (error) {
    console.error('Get event details error:', error);
    throw error;
  }
}

export async function updateEventRsvp(params: UpdateEventRsvpParams): Promise<UpdateEventRsvpResponse> {
  try {
    const { eventId, rsvp } = params;

    // Validate parameters
    if (!eventId || String(eventId).trim() === '') {
      throw new Error('Event ID is required');
    }
    if (typeof rsvp !== 'boolean') {
      throw new Error('RSVP status must be a boolean');
    }

    const requestBody: RsvpRequest = { rsvp };

    const response = await fetch(`${API_BASE_URL}/events/${eventId}/rsvp`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid event ID or RSVP status.');
      }
      if (response.status === 404) {
        throw new Error('Event not found.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: RsvpApiResponse = await response.json();
    
    if (data.statusCode === '200') {
      return {
        success: true,
        message: data.message
      };
    } else {
      throw new Error(data.message || 'Failed to update RSVP status');
    }
  } catch (error) {
    console.error('Update event RSVP error:', error);
    throw error;
  }
}

export async function deleteEvent(params: DeleteEventParams): Promise<DeleteEventResponse> {
  try {
    const { eventId } = params;

    // Validate eventId
    if (!eventId || String(eventId).trim() === '') {
      throw new Error('Event ID is required');
    }

    const response = await fetch(`${API_BASE_URL}/events/${eventId}/delete`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid event ID.');
      }
      if (response.status === 404) {
        throw new Error('Event not found.');
      }
      if (response.status === 403) {
        throw new Error('You do not have permission to delete this event.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: DeleteEventApiResponse = await response.json();
    
    if (data.statusCode === '200') {
      return {
        success: true,
        message: data.message
      };
    } else {
      throw new Error(data.message || 'Failed to delete event');
    }
  } catch (error) {
    console.error('Delete event error:', error);
    throw error;
  }
}

export async function createEvent(params: CreateEventRequest): Promise<CreateEventResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/events/create`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      if (response.status === 401) {
        handleAuthError();
        throw new Error('Authentication failed. Please login again.');
      }
      if (response.status === 400) {
        throw new Error('Invalid event data provided.');
      }
      if (response.status === 403) {
        throw new Error('You do not have permission to create events.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: CreateEventResponse = await response.json();
    
    if (data.statusCode === '200') {
      return data;
    } else {
      throw new Error(data.message || 'Failed to create event');
    }
  } catch (error) {
    console.error('Create event error:', error);
    throw error;
  }
}
