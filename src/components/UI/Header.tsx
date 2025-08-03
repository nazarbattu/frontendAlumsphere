'use client';

// Imports
import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
// import SearchBar from './SearchBar';
// import EditableProfileModal from 'features/profile/EditableProfileModal';
import { useRouter } from 'next/navigation';
import { useLoading } from './LoadingProvider';

// User interface to match the auth structure
interface User {
  _id: string;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    photoUrl?: string;
  };
}

interface UserMenuProps {
  anchorEl: null | HTMLElement;
  open: boolean;
  onClose: () => void;
  onViewProfile: () => void;
  onLogout: () => void;
  userName: string;
  userEmail: string;
  userInitials: string;
}

// UserMenu Component
const UserMenu: React.FC<UserMenuProps> = ({
  anchorEl,
  open,
  onClose,
  onViewProfile,
  onLogout,
  userName,
  userEmail,
  userInitials,
}) => (
  <Menu
    id="user-menu"
    anchorEl={anchorEl}
    open={open}
    onClose={onClose}
    onClick={onClose}
    slotProps={{
      paper: {
        sx: {
          borderRadius: 2,
          minWidth: 280,
          boxShadow: '0 8px 32px rgba(76, 6, 76, 0.2)',
          mt: 1,
          overflow: 'hidden',
        },
      },
    }}
    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
  >
    <Box sx={{
      p: 2,
      pt: 1,
      borderBottom: '1px solid #e0e0e0',
      bgcolor: '#fafafa',
      display: 'flex',
      alignItems: 'center',
      m: 0,
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar
          sx={{
            width: 48,
            height: 48,
            bgcolor: 'var(--primary)',
            color: '#ffffff',
            fontSize: '1.2rem',
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          {userInitials}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="h6"
            sx={{
              color: 'var(--primary)',
              fontWeight: 600,
              fontSize: '1rem',
              lineHeight: 1.2,
              mb: 0.5,
            }}
            noWrap
          >
            {userName}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: '#666',
              fontSize: '0.875rem',
              lineHeight: 1.2,
            }}
            noWrap
          >
            {userEmail}
          </Typography>
        </Box>
      </Box>
    </Box>
    <MenuItem
      onClick={onViewProfile}
      disableGutters
      sx={{
        height: 48,
        px: 2,
        mb: -1,
        '&:hover': {
          backgroundColor: '#f3e6f7',
        },
      }}
    >
      <ListItemIcon sx={{ color: 'var(--primary)', minWidth: 40 }}>
        <PersonIcon sx={{ fontSize: 20 }} />
      </ListItemIcon>
      <ListItemText
        primary={
          <Typography
            sx={{
              color: 'var(--primary)',
              fontWeight: 500,
              fontSize: '0.875rem',
            }}
          >
            View Profile
          </Typography>
        }
      />
    </MenuItem>
    <Divider sx={{ mt: 0, mb: 0 }} />
    <MenuItem
      onClick={onLogout}
      sx={{
        height: 48,
        px: 2,
        mt: -1,
        mb: -1,
        '&:hover': {
          backgroundColor: '#ffebee',
        },
      }}
    >
      <ListItemIcon sx={{ color: '#d32f2f', minWidth: 40 }}>
        <LogoutIcon sx={{ fontSize: 20 }} />
      </ListItemIcon>
      <ListItemText
        primary={
          <Typography
            sx={{
              color: '#d32f2f',
              fontWeight: 500,
              fontSize: '0.875rem',
            }}
          >
            Log Out
          </Typography>
        }
      />
    </MenuItem>
  </Menu>
);

// Simple SearchBar placeholder component
const SearchBar: React.FC<{ placeholder: string; value: string; onChange: (e: any) => void }> = ({ placeholder, value, onChange }) => (
  <Box
    sx={{
      width: '100%',
      height: 40,
      bgcolor: 'var(--accent)',
      borderRadius: 2,
      display: 'flex',
      alignItems: 'center',
      px: 2,
      border: '1px solid rgba(255, 255, 255, 0.2)',
    }}
  >
    <Typography
      component="input"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      sx={{
        width: '100%',
        bgcolor: 'transparent',
        border: 'none',
        outline: 'none',
        color: '#ffffff',
        fontSize: '0.875rem',
        '&::placeholder': {
          color: 'rgba(255, 255, 255, 0.7)',
        },
      }}
    />
  </Box>
);

// Header Component
const Header: React.FC = () => {
  const { showLoading, hideLoading } = useLoading();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const [search, setSearch] = useState('');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  // Function to update user data when get me API is called
  const updateUserData = (userData: User) => {
    setUser(userData);
  };

  // Expose updateUserData globally so it can be called from features
  useEffect(() => {
    (window as any).updateHeaderUserData = updateUserData;
    return () => {
      delete (window as any).updateHeaderUserData;
    };
  }, []);

  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleViewProfile = () => {
    setProfileModalOpen(true);
    handleCloseMenu();
  };

  const handleLogout = async () => {
    try {
      // Show loading screen
      showLoading('Logging out...');
      
      // Call server-side logout API to clear cookies
      const response = await fetch('/api/auth/logout', { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Logout API call failed');
      }

      // Clear client-side state
      setUser(null);
      
      // Trigger navigation - loader stays visible until navigation actually starts
      window.location.href = '/';
      
    } catch (error) {
      console.error('Logout error:', error);
      // Still redirect even if logout fails
      window.location.href = '/';
    }
  };

  // Get user information from state
  const userName = user ? `${user.profile.firstName} ${user.profile.lastName}`.trim() : 'User';
  const userEmail = user?.email || 'user@example.com';
  const userInitials = user ? 
    `${user.profile.firstName?.[0] || 'U'}${user.profile.lastName?.[0] || ''}`.toUpperCase() : 
    'U';

  return (
    <Box
      sx={{ 
        backgroundColor: 'var(--primary)', 
        color: '#ffffff', 
        display: 'flex', 
        alignItems: 'center',
        height: '100%',
        px: 2.5,
      }}
    >
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <SchoolIcon sx={{ fontSize: 32, color: '#ffffff', mr: 1 }} />
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ fontWeight: 600, color: '#ffffff', fontSize: '1.25rem' }}
          >
            AlumSphere
          </Typography>
        </Box>
      </Box>

      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
        <Box sx={{ width: '50%' }}>
          <SearchBar placeholder="Search alumni, events, jobs..." value={search} onChange={e => setSearch(e.target.value)}/>
        </Box>
      </Box>

      <Box sx={{ ml: 'auto' }}>
        <Avatar 
          src={user?.profile?.photoUrl}
          sx={{ 
              width: 40, 
              height: 40,
              bgcolor: '#ffffff',
              color: 'var(--primary)',
              fontSize: '1rem',
              fontWeight: 600,
              border: '2px solid #ffffff',
              cursor: 'pointer',
              '&:hover': {
                transform: 'scale(1.05)',
                transition: 'transform 0.2s',
              },
            }}
            aria-label="account of current user"
            aria-controls={open ? 'user-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={open ? 'true' : undefined}
            onClick={handleProfileClick}
          >
          {userInitials}
        </Avatar>
      </Box>

      <UserMenu
        anchorEl={anchorEl}
        open={open}
        onClose={handleCloseMenu}
        onViewProfile={handleViewProfile}
        onLogout={handleLogout}
        userName={userName}
        userEmail={userEmail}
        userInitials={userInitials}
      />
      {/* <EditableProfileModal open={profileModalOpen} onClose={() => setProfileModalOpen(false)} /> */}
    </Box>
  );
};

export default Header; 