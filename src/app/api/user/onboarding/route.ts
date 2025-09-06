import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl, API_CONFIG } from '@/config/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phoneCountryCode, phoneDigits, professionalExperience, userLocation } = body;

    // Validate required fields
    if (!phoneCountryCode || !phoneDigits) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Phone country code and phone digits are required',
          code: 1001
        },
        { status: 400 }
      );
    }

    if (!professionalExperience || !userLocation) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Professional experience and user location are required',
          code: 1001
        },
        { status: 400 }
      );
    }

    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Authorization header is required',
          code: 1001
        },
        { status: 401 }
      );
    }

    const response = await fetch(getBackendUrl(API_CONFIG.ENDPOINTS.AUTH.COMPLETE_ONBOARDING), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
      body: JSON.stringify({ phoneCountryCode, phoneDigits, professionalExperience, userLocation }),
    });

    const data = await response.json();
    
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('User onboarding error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error',
        code: 1001
      },
      { status: 500 }
    );
  }
} 