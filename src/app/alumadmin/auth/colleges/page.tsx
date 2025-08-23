'use client';

import dynamic from 'next/dynamic';

const AlumAdminPage = dynamic(() => import('@/features/AlumAdmin/AlumAdminPage'), {
  ssr: false,
  loading: () => <div>Loading admin panel...</div>
});

export default function AdminCollegesPage() {
  return <AlumAdminPage />;
}
