import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/config/api';
import { clearAuthCookies } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('authToken')?.value;
    
    if (token) {
      // Forward logout request to backend
      const response = await fetch(`${getBackendUrl('/api')}/auth/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      // Clear cookies regardless of backend response
      await clearAuthCookies();
      
      return NextResponse.json({ success: true, message: 'Logged out successfully' });
    }

    // If no token, just clear cookies
    await clearAuthCookies();
    return NextResponse.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout proxy error:', error);
    // Still clear cookies even if backend call fails
    await clearAuthCookies();
    return NextResponse.json({ success: true, message: 'Logged out successfully' });
  }
}
