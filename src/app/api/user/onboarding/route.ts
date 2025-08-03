import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:4000/api';

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, middleName, lastName, professional, mobileNumber, location } = body;

    // Validate required personal information
    if (!firstName || !lastName) {
      return NextResponse.json(
        { 
          statusCode: '10001', 
          message: 'First name and last name are required', 
          timestamp: new Date().toISOString() 
        },
        { status: 400 }
      );
    }

    // Validate that at least one of professional or mobileNumber is provided
    if (!professional && !mobileNumber) {
      return NextResponse.json(
        { 
          statusCode: '10001', 
          message: 'Value must contain at least one of [professional, mobileNumber]', 
          timestamp: new Date().toISOString() 
        },
        { status: 400 }
      );
    }

    const response = await fetch(`${BACKEND_API_URL}/user/onboarding`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': request.headers.get('Authorization') || '',
      },
      body: JSON.stringify({ firstName, middleName, lastName, professional, mobileNumber, location }),
    });

    const data = await response.json();
    
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('User onboarding error:', error);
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