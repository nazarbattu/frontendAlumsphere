import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { Header, ToolbarWrapper, LoadingProvider, ToastProvider, UserDataInitializer } from '@/components'
import { UserProvider } from '@/contexts/UserContext'

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Check authentication server-side
  const user = await getCurrentUser()
  
  // If user is not authenticated, redirect to login
  if (!user) {
    redirect('/login')
  }

  // If user is authenticated but onboarding is not completed, redirect to login
  if (user && !user.onboardingCompleted) {
    redirect('/login')
  }

  // If user is authenticated and onboarding is completed, render the features with header and toolbar
  return (
    <LoadingProvider>
      <ToastProvider>
        <UserProvider>
          <UserDataInitializer />
          <div className="auth-layout" style={{
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            <div style={{ height: '70px', flexShrink: 0 }}>
              <Header />
            </div>
            <div className="auth-content" style={{
              flex: 1,
              display: 'flex',
              overflow: 'hidden'
            }}>
              <div style={{ flexShrink: 0 }}>
                <ToolbarWrapper />
              </div>
              <main className="feature-container" style={{
                flex: 1,
                overflow: 'auto',
              }}>
                {children}
              </main>
            </div>
          </div>
        </UserProvider>
      </ToastProvider>
    </LoadingProvider>
  )
} 