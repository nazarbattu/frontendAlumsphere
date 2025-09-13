import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl, API_CONFIG } from '@/config/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { statusCode: '10001', message: 'Email is required', timestamp: new Date().toISOString() },
        { status: 400 }
      );
    }
    
    // Forward request to backend (no token required for OTP sending)
    const response = await fetch(getBackendUrl(API_CONFIG.ENDPOINTS.AUTH.SEND_OTP), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Login OTP proxy error:', error);
    return NextResponse.json(
      { 
        statusCode: '10001', 
        message: 'Internal server error', 
        timestamp: new Date().toISOString() 
      },
      { status: 500 }
    );
  }
}
