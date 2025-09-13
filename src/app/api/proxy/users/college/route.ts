import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/config/api';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('authToken')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Extract query parameters
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '0';
    const size = searchParams.get('size') || '10';
    const searchText = searchParams.get('searchText') || '';
    const batch = searchParams.get('batch') || '';
    const fieldOfStudy = searchParams.get('fieldOfStudy') || '';
    const role = searchParams.get('role') || '';

    // Build query string
    const queryParams = new URLSearchParams();
    if (page) queryParams.append('page', page);
    if (size) queryParams.append('size', size);
    if (searchText) queryParams.append('searchText', searchText);
    if (batch) queryParams.append('batch', batch);
    if (fieldOfStudy) queryParams.append('fieldOfStudy', fieldOfStudy);
    if (role) queryParams.append('role', role);

    const queryString = queryParams.toString();
    const url = `${getBackendUrl('/api')}/users/college${queryString ? `?${queryString}` : ''}`;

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
    console.error('Get college users proxy error:', error);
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
