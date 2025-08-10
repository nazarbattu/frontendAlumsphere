'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAdminAuthenticated } from '@/services/adminAuth';

export default function AdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    // Check admin authentication client-side
    if (!isAdminAuthenticated()) {
      router.push('/alumadmin/login');
      return;
    }
  }, [router]);

  // Show loading or redirect if not authenticated
  if (!isAdminAuthenticated()) {
    return null; // Will redirect in useEffect
  }

  // If authenticated, render the admin pages
  return (
    <div className="admin-auth-layout">
      {children}
    </div>
  );
}
