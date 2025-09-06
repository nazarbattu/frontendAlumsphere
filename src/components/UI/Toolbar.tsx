'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, List, ListItem, ListItemIcon, ListItemText, Tooltip, useTheme } from '@mui/material';
import ListItemButton from '@mui/material/ListItemButton';
import CampaignIcon from '@mui/icons-material/Campaign';
import GroupsIcon from '@mui/icons-material/Groups';
import WorkIcon from '@mui/icons-material/Work';
import PeopleIcon from '@mui/icons-material/People';
import EventIcon from '@mui/icons-material/Event';
import ArticleIcon from '@mui/icons-material/Article';
import ChatIcon from '@mui/icons-material/Chat';
import Link from 'next/link';

interface ToolbarProps {
  activeKey: string;
}

const menuItems = [
  { key: 'blogs', label: 'Blogs', icon: <ArticleIcon />, testId: 'blogs-button', href: '/blogs' },
  { key: 'chats', label: 'Chats & Spaces', icon: <GroupsIcon />, testId: 'chats-button', href: '/chats' },
  { key: 'dms', label: 'DMs', icon: <ChatIcon />, testId: 'dms-button', href: '/dms' },
  { key: 'jobs', label: 'Jobs', icon: <WorkIcon />, testId: 'jobs-button', href: '/jobs' },
  { key: 'people', label: 'People', icon: <PeopleIcon />, testId: 'people-button', href: '/people' },
  { key: 'events', label: 'Events', icon: <EventIcon />, testId: 'events-button', href: '/events' },
];

const Toolbar: React.FC<ToolbarProps> = ({ activeKey }) => {
  const [isHovered, setIsHovered] = useState(false);
  const theme = useTheme();

  const isExpanded = useMemo(() => {
    // Only expand on hover for non-blogs features
    // For blogs, always stay expanded
    return activeKey === 'blogs' || (isHovered && activeKey !== 'blogs');
  }, [activeKey, isHovered]);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);
  
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  return (
    <Box
      sx={{
        backgroundColor: 'var(--primary)',
        height: '100%', // Use full height from parent
        width: isExpanded ? '280px' : '70px',
        px: 1,
        transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
        '&:hover': {
          width: activeKey === 'blogs' ? '280px' : '280px', // Always expand on hover
        },
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          pt: 2,
          overflow: 'auto'
        }}
      >
        <List>
          {menuItems.map((item) => {
            const isActive = activeKey === item.key;
            return (
              <ListItem
                key={item.key}
                disablePadding
                sx={{ mb: 1 }}
              >
                <Tooltip title={item.label} placement="right" open={false}>
                  <Link 
                    href={item.href}
                    style={{ 
                      textDecoration: 'none',
                      width: '100%',
                      display: 'block'
                    }}
                  >
                    <ListItemButton
                      sx={{
                        minHeight: 60,
                        display: 'flex',
                        alignItems: 'center',
                        // Center icons when collapsed, left-align when expanded
                        justifyContent: isExpanded ? 'flex-start' : 'center',
                        // Only highlight background when expanded
                        background: isActive && isExpanded ? 'rgba(255, 255, 255, 0.15)' : 'none',
                        borderRadius: 16,
                        px: isExpanded ? 2 : 1, // Less padding when collapsed
                        '&:hover': {
                          background: isActive && isExpanded ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                        },
                        transition: 'background 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          width: '100%',
                          minWidth: 0, // Allow flex items to shrink
                          // Fixed positioning for consistent alignment
                          position: 'relative',
                          justifyContent: isExpanded ? 'flex-start' : 'center',
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            // Use exact accent color for active state to match search bar
                            color: isActive ? '#ad5db9' : '#FFFFFF',
                            minWidth: 44, // Fixed width for icon container
                            width: 44,
                            height: 44,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0, // Prevent icon from shrinking
                            // Fixed positioning to prevent movement
                            position: 'relative',
                            left: isExpanded ? 0 : 'auto', // Auto center when collapsed
                            '& .MuiSvgIcon-root': {
                              fontSize: 28,
                            },
                            transition: 'color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          }}
                          data-testid={item.testId}
                        >
                          {item.icon}
                        </ListItemIcon>
                        {isExpanded && (
                          <ListItemText
                            primary={item.label}
                            sx={{
                              color: '#FFFFFF',
                              ml: 3,
                              minWidth: 0, // Allow text to shrink
                              flex: 1, // Take remaining space
                              // Fixed positioning for text
                              position: 'relative',
                              '& .MuiListItemText-primary': {
                                fontSize: '1rem',
                                fontWeight: 400,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }
                            }}
                          />
                        )}
                      </Box>
                    </ListItemButton>
                  </Link>
                </Tooltip>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Box>
  );
};

export default Toolbar; 