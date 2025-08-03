import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { Header, ToolbarWrapper } from '@/components'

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

  // If user is authenticated, render the features with header and toolbar
  return (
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
  )
} 