'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import FluidLoader from './FluidLoader';

interface LoadingContextType {
  isLoading: boolean;
  loadingMessage: string;
  showLoading: (message?: string) => void;
  hideLoading: () => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Loading...');
  const [isNavigating, setIsNavigating] = useState(false);
  const router = useRouter();

  const showLoading = (message: string = 'Loading...') => {
    setLoadingMessage(message);
    setIsLoading(true);
    setIsNavigating(false); // Reset navigation state
  };

  const hideLoading = () => {
    setIsLoading(false);
    setIsNavigating(false);
  };

  // Track navigation events using browser events
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Navigation is starting, keep loader visible
      setIsNavigating(true);
    };

    const handleUnload = () => {
      // Navigation is happening, keep loader visible
      setIsNavigating(true);
    };

    const handlePageHide = () => {
      // Page is being hidden (navigation starting)
      setIsNavigating(true);
    };

    const handleVisibilityChange = () => {
      // Page visibility changed (user switched tabs, etc.)
      if (document.visibilityState === 'hidden' && isLoading) {
        // User navigated away, keep loader visible
        setIsNavigating(true);
      }
    };

    // Listen for navigation events
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('unload', handleUnload);
    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('unload', handleUnload);
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isLoading]);

  // Keep loader visible until navigation actually starts
  useEffect(() => {
    if (isNavigating && isLoading) {
      // Navigation started, let it happen naturally
      // Don't call hideLoading() - let the navigation complete
    }
  }, [isNavigating, isLoading]);

  // Fallback: If loading is active for too long without navigation, reset
  useEffect(() => {
    if (isLoading && !isNavigating) {
      const timeout = setTimeout(() => {
        // If loading has been active for 10 seconds without navigation, reset
        if (isLoading && !isNavigating) {
          setIsLoading(false);
          setIsNavigating(false);
        }
      }, 10000);

      return () => clearTimeout(timeout);
    }
  }, [isLoading, isNavigating]);

  return (
    <LoadingContext.Provider value={{ isLoading, loadingMessage, showLoading, hideLoading }}>
      {children}
      <FluidLoader isVisible={isLoading} message={loadingMessage} />
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
} 