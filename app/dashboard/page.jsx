import { checkAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import DashboardClient from './DashboardClient';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const isAuthenticated = await checkAuth();

  if (!isAuthenticated) {
    redirect('/dashboard/login');
  }

  return <DashboardClient />;
}
