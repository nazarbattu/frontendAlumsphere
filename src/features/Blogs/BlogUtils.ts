import { Blog, Comment, Event, BlogFilters } from './BlogTypes';

export const generateMockEvents = (): Event[] => {
  const events: Event[] = [
    {
      id: '1',
      title: 'Alumni Networking Mixer',
      type: 'Networking',
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      time: '6:00 PM - 9:00 PM',
      location: 'Downtown Conference Center',
      attendees: 45,
      maxAttendees: 100,
      description: 'Connect with fellow alumni in a relaxed social setting',
      isRegistered: false
    },
    {
      id: '2',
      title: 'Tech Industry Panel Discussion',
      type: 'Panel',
      date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      time: '2:00 PM - 4:00 PM',
      location: 'Virtual Event',
      attendees: 120,
      maxAttendees: 200,
      description: 'Join industry experts for an insightful discussion on current trends',
      isRegistered: false
    },
    {
      id: '3',
      title: 'Career Development Workshop',
      type: 'Workshop',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      time: '10:00 AM - 12:00 PM',
      location: 'University Campus',
      attendees: 28,
      maxAttendees: 50,
      description: 'Interactive session to develop practical skills and knowledge',
      isRegistered: false
    },
    {
      id: '4',
      title: 'Startup Pitch Competition',
      type: 'Competition',
      date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      time: '1:00 PM - 5:00 PM',
      location: 'Innovation Hub',
      attendees: 85,
      maxAttendees: 150,
      description: 'Exciting competitive event showcasing innovative ideas',
      isRegistered: false
    },
    {
      id: '5',
      title: 'Mentorship Program Launch',
      type: 'Program',
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      time: '3:00 PM - 4:30 PM',
      location: 'Online Platform',
      attendees: 65,
      maxAttendees: 100,
      description: 'Structured program designed to support your professional growth',
      isRegistered: false
    }
  ];

  return events;
};

// Utility functions
export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - dateObj.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export const formatTimeAgo = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - dateObj.getTime());
  const diffMinutes = Math.floor(diffTime / (1000 * 60));
  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const filterBlogs = (blogs: Blog[], filters: BlogFilters): Blog[] => {
  return blogs.filter(blog => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = 
        (blog.content && blog.content.toLowerCase().includes(searchLower)) ||
        (blog.userName && blog.userName.toLowerCase().includes(searchLower));
      
      if (!matchesSearch) return false;
    }

    return true;
  });
};

export const sortBlogs = (blogs: Blog[]): Blog[] => {
  return [...blogs].sort((a, b) => {
    const dateA = new Date(a.dateTimePosted);
    const dateB = new Date(b.dateTimePosted);
    return dateB.getTime() - dateA.getTime();
  });
};
