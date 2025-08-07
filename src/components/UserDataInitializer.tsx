'use client';

import React, { useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import { useLoading } from '@/components/UI/LoadingProvider';
import { useToast } from '@/components/UI/Toast';

export default function UserDataInitializer() {
  const { user, refreshUserData, isLoading, error } = useUser();
  const { showLoading, hideLoading } = useLoading();
  const { showToast } = useToast();

  useEffect(() => {
    const initializeUserData = async () => {
      // If user data already exists, don't fetch again
      if (user) {
        return;
      }

      // Check if we have a token
      const token = localStorage.getItem('authToken');
      if (!token) {
        return;
      }

      try {
        showLoading('Loading user data...');
        await refreshUserData();
      } catch (error: any) {
        console.error('Failed to initialize user data:', error);
        showToast('Failed to load user data. Please try again later.', 'error');
      } finally {
        hideLoading();
      }
    };

    initializeUserData();
  }, [user, refreshUserData, showLoading, hideLoading, showToast]);

  // Show error toast when error occurs
  useEffect(() => {
    if (error) {
      showToast(error, 'error');
    }
  }, [error, showToast]);

  // This component doesn't render anything
  return null;
} 