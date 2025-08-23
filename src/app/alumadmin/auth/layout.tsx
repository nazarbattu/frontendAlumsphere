'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAdminAuthenticatedClient } from '@/lib/clientAuth';

export default function AdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    // Check admin authentication client-side only
    const checkAuth = () => {
      const authStatus = isAdminAuthenticatedClient();
      setIsAuthenticated(authStatus);
      
      if (!authStatus) {
        router.push('/alumadmin/login');
        return;
      }
    };

    checkAuth();
  }, [router]);

  // Show loading while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="admin-auth-layout">
        <div>Loading...</div>
      </div>
    );
  }

  // Show loading or redirect if not authenticated
  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  // If authenticated, render the admin pages
  return (
    <div className="admin-auth-layout">
      {children}
    </div>
  );
}
