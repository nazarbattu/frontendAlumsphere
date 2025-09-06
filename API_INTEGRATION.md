# API Integration Documentation

## Overview

This project has been integrated with the authentication APIs as specified. The integration includes:

1. **Email OTP Flow**: User enters email → OTP is sent → User verifies OTP
2. **Onboarding Flow**: If user needs onboarding → Complete profile → Redirect to blogs
3. **Direct Login**: If user already onboarded → Store token → Redirect to blogs

## API Endpoints

### 1. Send Login OTP
- **Endpoint**: `/api/auth/login-otp`
- **Method**: POST
- **Request**: `{ "email": "user@example.com" }`
- **Response**: `{ "statusCode": "10000", "message": "Signin OTP generated successfully", "data": { "otp": 123456 } }`

### 2. Verify Login OTP
- **Endpoint**: `/api/auth/login/student`
- **Method**: POST
- **Request**: `{ "email": "user@example.com", "otp": 123456 }`
- **Response**: User data with tokens and onboarding status

### 3. Submit Onboarding
- **Endpoint**: `/api/user/onboarding`
- **Method**: POST
- **Request**: Professional and mobile number data
- **Response**: Onboarding completion confirmation

## Environment Variables

Add these to your `.env.local` file:

```env
# Backend API URL (for server-side API routes)
BACKEND_API_URL=http://localhost:8080
# Frontend API URL (for client-side requests)
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Authentication Flow

1. **User enters email** → Calls `/api/auth/login-otp`
2. **User enters OTP** → Calls `/api/auth/login/student`
3. **If onboarding=false** → Store token → Redirect to `/blogs`
4. **If onboarding=true** → Show onboarding form → Submit to `/api/user/onboarding` → Store token → Redirect to `/blogs`

## Token Management

- **Client-side**: Tokens stored in localStorage for immediate access
- **Server-side**: Tokens stored in HTTP-only cookies for security
- **Middleware**: Protects routes and redirects unauthenticated users

## Files Modified/Created

### New Files:
- `src/services/auth.ts` - API service layer
- `src/app/api/auth/login-otp/route.ts` - OTP endpoint
- `src/app/api/auth/login/student/route.ts` - Login endpoint
- `src/app/api/user/onboarding/route.ts` - Onboarding endpoint
- `src/app/api/auth/store-token/route.ts` - Token storage endpoint

### Modified Files:
- `src/components/auth/LoginForm.tsx` - Updated to use real APIs
- `src/lib/auth.ts` - Updated token management
- `middleware.ts` - Added authentication protection
- `env.example` - Added backend API configuration

## Usage

1. Set up your environment variables
2. Start your backend server
3. Run the frontend application
4. Navigate to `/login` to test the authentication flow

## Error Handling

The integration includes comprehensive error handling:
- API response validation
- Network error handling
- User-friendly error messages
- Proper error states in the UI

## Security Features

- HTTP-only cookies for token storage
- Server-side token validation
- Protected routes with middleware
- Secure token transmission 