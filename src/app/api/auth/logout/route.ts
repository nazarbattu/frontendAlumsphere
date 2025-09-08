import { clearAuthCookies } from '@/lib/auth'
import { NextRequest, NextResponse } from 'next/server'
import { getBackendUrl, API_CONFIG } from '@/config/api'

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    
    // Clear cookies immediately without waiting for backend response
    await clearAuthCookies();
    
    // Call backend logout asynchronously without waiting for response
    if (authHeader) {
      fetch(getBackendUrl(API_CONFIG.ENDPOINTS.AUTH.LOGOUT), {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      }).catch(error => {
        console.error('Backend logout error (non-blocking):', error);
      });
    }
    
    // Return success immediately
    return NextResponse.json(
      { 
        success: true, 
        message: 'Logged out successfully',
        code: 1000
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Logout error:', error);
    // Still clear cookies on error
    await clearAuthCookies();
    return NextResponse.json(
      { 
        success: true, 
        message: 'Logged out successfully',
        code: 1000
      },
      { status: 200 }
    );
  }
} 