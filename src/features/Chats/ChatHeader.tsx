'use client'

import React from 'react';
import { Box, Typography, IconButton, Avatar } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import MoreVertIcon from '@mui/icons-material/MoreVert';

interface ChatHeaderProps {
  name: string;
  avatarUrl?: string;
  isGroup?: boolean;
  memberCount?: number;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ name, avatarUrl, isGroup, memberCount }) => {
  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      px: 3,
      py: 1.5,
      borderBottom: '1px solid #eee',
      minHeight: 64,
      bgcolor: '#faf6fa',
    }}>
      {/* Left: Avatar and name for DMs, or #name for group */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {!isGroup && (
          <Avatar src={avatarUrl} sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: '#e6c6f7', color: '#4c064c', fontWeight: 600, fontSize: '1.1rem' }}>
            {name?.split(' ').map(n => n[0]).join('').toUpperCase()}
          </Avatar>
        )}
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#4c064c' }}>
          {isGroup ? `#${name}` : name}
        </Typography>
      </Box>
      {/* Right: Only show people count and menu for group */}
      {isGroup && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: '#f3e6f7', borderRadius: 2, px: 1, py: 0.5 }}>
            <Typography sx={{ fontWeight: 500, color: '#4c064c', mr: 0.5 }}>{memberCount ?? 0}</Typography>
            <PeopleIcon sx={{ color: '#4c064c', fontSize: 22 }} />
          </Box>
          <IconButton size="small" sx={{ color: '#4c064c' }}>
            <MoreVertIcon />
          </IconButton>
        </Box>
      )}
    </Box>
  );
};

export default ChatHeader; 