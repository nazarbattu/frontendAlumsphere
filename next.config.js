/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable SWC minification for better performance
  swcMinify: true,
  
  // Temporarily disable React strict mode to prevent duplicate message sends
  reactStrictMode: false,
  
  // Optimize images with better configuration
  images: {
    domains: [],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  
  // Enable experimental features (only stable ones)
  experimental: {
    // Enable optimized package imports
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },
  
  // Compiler options for better performance
  compiler: {
    // Remove console.logs in production
    removeConsole: process.env.NODE_ENV === 'production',
    // Enable emotion for better MUI support
    emotion: true,
  },
  
  // Webpack configuration for better bundle optimization
  webpack: (config, { dev, isServer }) => {
    // Optimize bundle size
    if (!dev && !isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            chunks: 'all',
          },
          mui: {
            test: /[\\/]node_modules[\\/]@mui[\\/]/,
            name: 'mui',
            chunks: 'all',
          },
        },
      }
    }
    
    return config
  },
  
  // Headers for security and performance
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      {
        source: '/api/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, must-revalidate',
          },
        ],
      },
    ]
  },
  
  // Route rewrites for clean URLs
  async rewrites() {
    return [
      {
        source: '/jobs',
        destination: '/auth/jobs',
      },
      {
        source: '/blogs',
        destination: '/auth/blogs',
      },
      {
        source: '/chats',
        destination: '/auth/chats',
      },
      {
        source: '/dms',
        destination: '/auth/dms',
      },
      {
        source: '/people',
        destination: '/auth/people',
      },
      {
        source: '/settings',
        destination: '/auth/settings',
      },
      {
        source: '/events',
        destination: '/auth/events',
      },
    ]
  },
  
  // Redirects for better SEO and user experience
  async redirects() {
    return [
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
    ]
  },
  
  // Enable source maps in development
  productionBrowserSourceMaps: true,
  
  // Optimize for production
  poweredByHeader: false,
  
  // Enable compression
  compress: true,
}

module.exports = nextConfig 