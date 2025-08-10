import type { Metadata } from 'next';
import { Box, Container } from '@mui/material';

export const metadata: Metadata = {
  title: 'AlumSphere Admin',
  description: 'Admin panel for AlumSphere platform',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #4c064c 0%, #6a0d6a 50%, #4c064c 100%)',
    }}>
      <Container maxWidth="xl" sx={{ py: 2 }}>
        {children}
      </Container>
    </Box>
  );
}
