import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Create response
  const response = NextResponse.next()
  
  // Add the pathname to headers so we can access it in server components
  response.headers.set('x-pathname', pathname)
  
  // Allow public routes
  const publicRoutes = [
    '/login', 
    '/alumadmin/login',
    '/api/auth/login-otp', 
    '/api/auth/login/student', 
    '/api/auth/login/app',
    '/api/auth/store-token'
  ]
  
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return response
  }
  
  // Handle admin routes
  if (pathname.startsWith('/alumadmin/auth')) {
    // Admin routes require admin authentication
    // Note: Client-side check is handled in AdminAuthLayout
    return response
  }
  
  // Handle student auth routes
  if (pathname.startsWith('/auth')) {
    // Student routes require student authentication
    const token = request.cookies.get('authToken')
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }
  
  // For other protected routes, check student auth
  if (!pathname.startsWith('/api/') && !pathname.startsWith('/alumadmin/')) {
    const token = request.cookies.get('authToken')
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
} 