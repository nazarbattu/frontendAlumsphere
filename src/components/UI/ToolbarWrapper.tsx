'use client';

import { usePathname } from 'next/navigation';
import Toolbar from './Toolbar';

export default function ToolbarWrapper() {
  const pathname = usePathname();
  
  // Extract active key from pathname
  let activeKey = 'blogs'; // default
  
  if (pathname.includes('/blogs') || pathname.includes('/auth/blogs')) {
    activeKey = 'blogs';
  } else if (pathname.includes('/chats') || pathname.includes('/auth/chats')) {
    activeKey = 'chats';
  } else if (pathname.includes('/people') || pathname.includes('/auth/people')) {
    activeKey = 'people';
  } else if (pathname.includes('/settings') || pathname.includes('/auth/settings')) {
    activeKey = 'settings';
  } else if (pathname.includes('/dms') || pathname.includes('/auth/dms')) {
    activeKey = 'dms';
  } else if (pathname.includes('/jobs') || pathname.includes('/auth/jobs')) {
    activeKey = 'jobs';
  } else if (pathname.includes('/events') || pathname.includes('/auth/events')) {
    activeKey = 'events';
  }
  
  return <Toolbar activeKey={activeKey} />;
} 