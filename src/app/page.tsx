import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { LandingPage } from '@/components'

export default async function HomePage() {
  // Check authentication server-side
  const user = await getCurrentUser()
  
  // If user is authenticated and onboarding is completed, redirect to blogs
  if (user && user.onboardingCompleted) {
    redirect('/blogs')
  }
  
  // If user is not authenticated, render the landing page
  return <LandingPage />
} 