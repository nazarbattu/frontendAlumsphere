import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/config/api';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('authToken')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '0';
    const size = searchParams.get('size') || '10';
    const userId = searchParams.get('userId');

    // Build query string without cache-busting parameters
    const queryParams = new URLSearchParams();
    queryParams.set('page', page);
    queryParams.set('size', size);
    if (userId) {
      queryParams.set('userId', userId);
    }

    const url = `${getBackendUrl('/api')}/blogs/feeds?${queryParams.toString()}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Get feeds proxy error:', error);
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
