import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { LoginForm } from '@/components/auth'

export default async function Login() {
  // Check authentication server-side
  const user = await getCurrentUser()
  
  // If user is already authenticated and onboarding is completed, redirect to blogs
  if (user && user.onboardingCompleted) {
    redirect('/blogs')
  }

  // If user is not authenticated, render login form
  return <LoginForm />
} 