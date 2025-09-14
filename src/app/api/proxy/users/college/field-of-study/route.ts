import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/config/api';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('authToken')?.value;
    
    if (!token) {
      return NextResponse.json({
        statusCode: '200',
        message: 'Field of study options retrieved successfully (mock data - no auth)',
        timestamp: new Date().toISOString(),
        data: {
          options: [
            'Computer Science and Engineering',
            'Electronics and Communication Engineering',
            'Mechanical Engineering',
            'Civil Engineering',
            'Electrical Engineering'
          ]
        }
      });
    }

    const backendUrl = `${getBackendUrl('/api')}/users/college/field-of-study`;

    const response = await fetch(backendUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { 
          statusCode: '10001', 
          message: `Backend error: ${response.status} - ${errorText}`, 
          timestamp: new Date().toISOString() 
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    // Return mock data for testing when backend is not available
    if (error instanceof Error && (error.name === 'AbortError' || error.message.includes('fetch'))) {
      return NextResponse.json({
        statusCode: '200',
        message: 'Field of study options retrieved successfully (mock data)',
        timestamp: new Date().toISOString(),
        data: {
          options: [
            'Computer Science and Engineering',
            'Electronics and Communication Engineering',
            'Mechanical Engineering',
            'Civil Engineering',
            'Electrical Engineering'
          ]
        }
      });
    }
    
    return NextResponse.json(
      { 
        statusCode: '10001', 
        message: `Internal server error: ${error instanceof Error ? error.message : 'Unknown error'}`, 
        timestamp: new Date().toISOString() 
      },
      { status: 500 }
    );
  }
}
