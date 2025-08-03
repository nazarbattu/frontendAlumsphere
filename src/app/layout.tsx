import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '@/styles/globals.css'
import { LoadingProvider } from '@/components/UI'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AlumSphere',
  description: 'A modern alumni network platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <LoadingProvider>
          {children}
        </LoadingProvider>
      </body>
    </html>
  )
} 