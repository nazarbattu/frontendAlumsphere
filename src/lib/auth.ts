import { cookies } from 'next/headers'
import { User, ApiResponse } from '@/services/auth'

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

export async function validateToken(token: string): Promise<User | null> {
  try {
    // Use Next.js API route as proxy
    const response = await fetch(`${'http://localhost:3000'}/api/user/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    const data: ApiResponse = await response.json()

    if (data.statusCode === '10000' && data.data?.user) {
      return data.data.user
    }

    return null
  } catch (error) {
    console.error('Token validation error:', error)
    return null
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const token = await getTokenFromCookies()
  if (!token) {
    return null
  }

  return await validateToken(token)
}

// Client-side logout function
export function logoutClient(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken')
    // Redirect to login page
    window.location.href = '/login'
  }
} 