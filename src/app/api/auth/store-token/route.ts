import { NextRequest, NextResponse } from 'next/server';
import { setAuthCookie } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Token is required' },
        { status: 400 }
      );
    }

    // Store token in HTTP-only cookie
    await setAuthCookie(token);

    return NextResponse.json({ success: true, message: 'Token stored successfully' });
  } catch (error) {
    console.error('Store token error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to store token' },
      { status: 500 }
    );
  }
} 