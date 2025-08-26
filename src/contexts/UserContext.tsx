'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/services/auth';

// Essential user data interface
export interface EssentialUserData {
  photoUrl?: string;
  email: string;
  userName: string; // firstName + lastName
  roles: Array<{ _id: string; code: string }>;
  _id: string;
}

interface UserContextType {
  user: EssentialUserData | null;
  isLoading: boolean;
  error: string | null;
  updateUserData: (userData: User) => void;
  clearUserData: () => void;
  refreshUserData: () => Promise<void>;
  setTestUserData: () => void; // Temporary for testing
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<EssentialUserData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load user data from localStorage on mount
  useEffect(() => {
    const loadUserFromStorage = () => {
      try {
        const storedUser = localStorage.getItem('userData');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
        }
      } catch (error) {
        console.error('Error loading user data from storage:', error);
        localStorage.removeItem('userData');
      }
    };

    loadUserFromStorage();
  }, []);

  // Convert full User object to EssentialUserData
  const convertToEssentialData = (userData: User): EssentialUserData => {
    return {
      photoUrl: userData.profile?.photoUrl,
      email: userData.email,
      userName: `${userData.profile?.firstName || ''} ${userData.profile?.lastName || ''}`.trim(),
      roles: userData.roles || [],
      _id: userData._id,
    };
  };

  // Store user data in localStorage
  const storeUserData = (userData: EssentialUserData) => {
    try {
      localStorage.setItem('userData', JSON.stringify(userData));
    } catch (error) {
      console.error('Error storing user data:', error);
    }
  };

  // Clear user data from localStorage
  const clearUserData = () => {
    try {
      localStorage.removeItem('userData');
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  };

  const updateUserData = (userData: User) => {
    const essentialData = convertToEssentialData(userData);
    setUser(essentialData);
    storeUserData(essentialData);
    setError(null);
  };

  const clearUserDataContext = () => {
    setUser(null);
    setError(null);
    clearUserData();
  };

  // Temporary function for testing - remove in production
  const setTestUserData = () => {
    const testUser: EssentialUserData = {
      photoUrl: '/avatars/ryan-taylor.jpg',
      email: 'ryan.taylor@example.com',
      userName: 'Ryan Taylor',
      roles: [{ _id: '1', code: 'USER' }],
      _id: 'test-user-id'
    };
    setUser(testUser);
    storeUserData(testUser);
    console.log('Test user data set:', testUser);
  };

  const refreshUserData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('/api/user/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.statusCode === '10000' && data.data?.user) {
        updateUserData(data.data.user);
      } else {
        throw new Error(data.message || 'Failed to fetch user data');
      }
    } catch (error: any) {
      console.error('Error refreshing user data:', error);
      setError(error.message || 'Failed to fetch user data');
      // Clear user data on error
      clearUserDataContext();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        isLoading,
        error,
        updateUserData,
        clearUserData: clearUserDataContext,
        refreshUserData,
        setTestUserData,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
} 