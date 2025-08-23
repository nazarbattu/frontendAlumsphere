// Client-side authentication utilities
// This file contains only client-side functions that can be safely imported by client components

// Client-side logout function
export function logoutClient(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken')
    // Redirect to login page
    window.location.href = '/login'
  }
}

// Admin authentication utilities
export function isAdminAuthenticatedClient(): boolean {
  if (typeof window === 'undefined') return false;
  
  const adminAuthToken = localStorage.getItem('adminAuthToken');
  const alumAdminAuth = localStorage.getItem('alumAdminAuth');
  return !!(adminAuthToken && alumAdminAuth === 'true');
}

export function getAdminTokenClient(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('adminAuthToken');
}

export function logoutAdminClient(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('adminAuthToken');
    localStorage.removeItem('adminRefreshToken');
    localStorage.removeItem('alumAdminAuth');
    localStorage.removeItem('adminUserData');
    // Redirect to admin login page
    window.location.href = '/alumadmin/login';
  }
}
