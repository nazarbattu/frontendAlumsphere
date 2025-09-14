import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/config/api';

export async function GET(
  request: NextRequest,
  { params }: { params: { blogId: string } }
) {
  try {
    const token = request.cookies.get('authToken')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { blogId } = params;
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '0';
    const size = searchParams.get('size') || '10';

    // Build query string without cache-busting parameters
    const queryParams = new URLSearchParams();
    queryParams.set('page', page);
    queryParams.set('size', size);

    const response = await fetch(
      `${getBackendUrl('/api')}/blogs/${blogId}/comments?${queryParams.toString()}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Get comments proxy error:', error);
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

export async function POST(
  request: NextRequest,
  { params }: { params: { blogId: string } }
) {
  try {
    const token = request.cookies.get('authToken')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { blogId } = params;
    const body = await request.json();

    const response = await fetch(`${getBackendUrl('/api')}/blogs/${blogId}/comments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Post comment proxy error:', error);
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
