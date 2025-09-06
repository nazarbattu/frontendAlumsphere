import { cookies } from 'next/headers'

// New API Response Types
export interface NewApiResponse<T = any> {
  success: boolean;
  message: string;
  code: number;
  data?: T;
  // User data fields directly in response
  userId?: number;
  email?: string;
  role?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  onboardingCompleted?: boolean;
}

export interface NewUser {
  userId: number;
  email: string;
  role: string;
  firstName: string;
  middleName: string;
  lastName: string;
  onboardingCompleted: boolean;
}

export async function getTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get('authToken')?.value || null
}

export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set('authToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  })
}

export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete('authToken')
}

export async function validateToken(token: string): Promise<NewUser | null> {
  try {
    // Use Next.js API route as proxy
    const response = await fetch(`${'http://localhost:3000'}/api/user/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    const data: NewApiResponse<NewUser> = await response.json()

    if (data.success) {
      // The user data is directly in the response, not nested under data
      const userData = {
        userId: data.userId,
        email: data.email,
        role: data.role,
        firstName: data.firstName,
        middleName: data.middleName,
        lastName: data.lastName,
        onboardingCompleted: data.onboardingCompleted
      }
      return userData
    }

    return null
  } catch (error) {
    console.error('Token validation error:', error)
    return null
  }
}

export async function getCurrentUser(): Promise<NewUser | null> {
  const token = await getTokenFromCookies()
  if (!token) {
    return null
  }

  return await validateToken(token)
}

// Note: Client-side authentication utilities have been moved to src/lib/clientAuth.ts
// to avoid conflicts between server-side and client-side imports 