import { isAdmin } from '@/lib/api-auth';
import { redirect } from 'next/navigation';
import AdminDashboardClient from './AdminDashboardClient';

export default async function AdminPage() {
  const admin = await isAdmin();
  if (!admin) {
    redirect('/');
  }

  return <AdminDashboardClient />;
}
