import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/config/api';

export async function GET(
  request: NextRequest,
  { params }: { params: { commentId: string } }
) {
  try {
    const token = request.cookies.get('authToken')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { commentId } = params;
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '0';
    const size = searchParams.get('size') || '10';

    const response = await fetch(
      `${getBackendUrl('/api')}/blogs/comments/${commentId}/replies?page=${page}&size=${size}`,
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
    console.error('Get replies proxy error:', error);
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
  { params }: { params: { commentId: string } }
) {
  try {
    const token = request.cookies.get('authToken')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { commentId } = params;
    const body = await request.json();

    const response = await fetch(`${getBackendUrl('/api')}/blogs/comments/${commentId}/replies`, {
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
    console.error('Post reply proxy error:', error);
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
