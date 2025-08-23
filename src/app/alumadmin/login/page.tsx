'use client';

import dynamic from 'next/dynamic';

const AlumAdminLoginForm = dynamic(() => import('@/components/auth/AlumAdminLoginForm'), {
  ssr: false,
  loading: () => <div>Loading login form...</div>
});

export default function AdminLoginPage() {
  return <AlumAdminLoginForm />;
}
