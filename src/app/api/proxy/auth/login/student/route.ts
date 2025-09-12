import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl, API_CONFIG } from '@/config/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, otp } = body;

    if (!email || !otp) {
      return NextResponse.json(
        { statusCode: '10001', message: 'Email and OTP are required', timestamp: new Date().toISOString() },
        { status: 400 }
      );
    }
    
    // Forward request to backend (no token required for student login)
    const response = await fetch(getBackendUrl(API_CONFIG.ENDPOINTS.AUTH.STUDENT_LOGIN), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp }),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Login proxy error:', error);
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
