import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { getCurrentUser } from '@/lib/auth'
import { LandingPage } from '@/components'

export default async function HomePage() {
  // Get the current pathname
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') || '/'
  
  // Check authentication server-side
  const user = await getCurrentUser()
  
  // Only redirect to blogs if we're on the root path and user is authenticated
  if (user && user.onboardingCompleted && pathname === '/') {
    redirect('/blogs')
  }
  
  // If user is not authenticated, render the landing page
  return <LandingPage />
} 