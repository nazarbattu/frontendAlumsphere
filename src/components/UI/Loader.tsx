'use client'

interface LoaderProps {
  size?: 'small' | 'medium' | 'large'
  color?: string
}

export default function Loader({ size = 'medium', color = 'var(--primary-color)' }: LoaderProps) {
  return (
    <div className={`loader loader-${size}`} style={{ borderTopColor: color }}>
      <style jsx>{`
        .loader {
          border: 2px solid #f3f3f3;
          border-top: 2px solid;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .loader-small { width: 20px; height: 20px; }
        .loader-medium { width: 40px; height: 40px; }
        .loader-large { width: 60px; height: 60px; }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
} 