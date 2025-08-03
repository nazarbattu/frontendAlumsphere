# AlumSphere Frontend

A modern, responsive web application built with Next.js, React, and TypeScript for alumni networking and job opportunities.

## 🚀 Features

### Core Functionality
- **Authentication System** - Secure login and registration
- **Jobs Board** - Browse and post job opportunities
- **Company Search** - Integrated Clearbit API for company information
- **Location Search** - OpenStreetMap integration for location data
- **File Upload** - PDF attachment support for job postings
- **Responsive Design** - Mobile-first approach with Material-UI

### Jobs Board Features
- **Job Listings** - Browse available positions with detailed information
- **Job Posting** - Create and manage job postings with rich metadata
- **Search & Filter** - Advanced search with company, location, and experience filters
- **Job Details** - Comprehensive job information with company logos
- **File Attachments** - Support for PDF job descriptions and requirements

### User Experience
- **Modern UI/UX** - Clean, professional interface with consistent theming
- **Real-time Validation** - Form validation with graceful error handling
- **Responsive Layout** - Optimized for desktop, tablet, and mobile devices
- **Accessibility** - WCAG compliant with proper ARIA labels and keyboard navigation

## 🛠️ Technology Stack

### Frontend Framework
- **Next.js 14** - React framework with App Router
- **React 18** - UI library with hooks and modern patterns
- **TypeScript** - Type-safe JavaScript development

### UI Components
- **Material-UI (MUI)** - React component library
- **Emotion** - CSS-in-JS styling solution
- **Custom CSS Variables** - Consistent theming system

### External APIs
- **Clearbit API** - Company information and logos
- **OpenStreetMap Nominatim** - Location search and geocoding

### Development Tools
- **ESLint** - Code linting and formatting
- **Prettier** - Code formatting
- **TypeScript** - Static type checking

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd frontendAlumsphere
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Variables**
   Create a `.env.local` file in the root directory:
   ```env
   # API Keys (if required)
   CLEARBIT_API_KEY=your_clearbit_api_key
   
   # Next.js Configuration
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages
│   │   ├── login/         # Login page
│   │   └── jobs/          # Jobs board page
│   └── layout.tsx         # Root layout
├── components/             # Reusable components
│   ├── UI/                # UI components
│   │   ├── ClearbitCompanySearch.tsx
│   │   ├── LocationSearch.tsx
│   │   └── Header.tsx
│   └── shared/            # Shared components
├── features/              # Feature-based components
│   └── Jobs/              # Jobs feature
│       ├── JobsBoard.tsx
│       ├── JobDetails.tsx
│       └── JobPostModal.tsx
├── lib/                   # Utility functions
│   ├── auth.ts            # Authentication utilities
│   ├── utils.ts           # General utilities
│   └── muiTheme.ts        # Material-UI theme
└── styles/                # Global styles
    └── globals.css        # CSS variables and global styles
```

## 🎨 Design System

### Color Palette
- **Primary**: `#330536` - Main brand color
- **Accent**: `#ad5db9` - Secondary actions
- **Background**: `#f0f0f0` - Clean background
- **Text**: `#1a1a1a` - High contrast text
- **Border**: `#d0d0d0` - Subtle borders

### Typography
- **Font Family**: System fonts with fallbacks
- **Font Sizes**: Responsive scaling from 0.75rem to 2.125rem
- **Font Weights**: 400 (normal), 500 (medium), 600 (semibold), 700 (bold)

### Spacing
- **Base Unit**: 0.25rem (4px)
- **Scale**: xs (0.25rem), sm (0.5rem), md (1rem), lg (1.5rem), xl (2rem), 2xl (3rem)

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking

# Testing (if configured)
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode
```

## 📱 Responsive Design

The application is built with a mobile-first approach:

- **Mobile**: < 768px - Single column layout
- **Tablet**: 768px - 1024px - Adaptive layout
- **Desktop**: > 1024px - Full layout with sidebar

## 🔐 Authentication

The application includes a secure authentication system:

- **Protected Routes** - Authentication required for job features
- **Server-side Validation** - Secure authentication checks
- **Redirect Handling** - Proper navigation flow

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Configure environment variables
3. Deploy automatically on push to main branch

### Other Platforms
- **Netlify**: Configure build settings for Next.js
- **AWS Amplify**: Use Next.js build settings
- **Docker**: Create custom Dockerfile

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add some amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Code Style Guidelines
- Use TypeScript for all new code
- Follow ESLint configuration
- Use Material-UI components when possible
- Maintain consistent spacing and theming
- Write meaningful commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Material-UI** - Component library
- **Clearbit** - Company data API
- **OpenStreetMap** - Location data
- **Next.js Team** - React framework

## 📞 Support

For support, email support@alumsphere.com or create an issue in this repository.

---

**Built with ❤️ for the alumni community** 