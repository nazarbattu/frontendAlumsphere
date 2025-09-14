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
    const searchKey = searchParams.get('searchKey');
    const position = searchParams.get('position');
    const companyName = searchParams.get('companyName');
    const experience = searchParams.get('experience');

    // Build query string
    const queryParams = new URLSearchParams();
    queryParams.set('page', page);
    queryParams.set('size', size);
    if (searchKey) queryParams.set('searchKey', searchKey);
    if (position) queryParams.set('position', position);
    if (companyName) queryParams.set('companyName', companyName);
    if (experience) queryParams.set('experience', experience);

    console.log('queryParams', queryParams.toString());

    const response = await fetch(
      `${getBackendUrl('/api')}/jobs/my-jobs?${queryParams.toString()}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { 
      status: response.status,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  } catch (error) {
    console.error('Get my jobs proxy error:', error);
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
