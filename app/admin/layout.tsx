import type { Metadata } from 'next';
import { AdminAuthProvider } from '@/components/admin/AdminAuthContext';

export const metadata: Metadata = {
  title: {
    default: 'Admin Panel | StackEarn IT Solutions',
    template: '%s | StackEarn Admin',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>;
}
