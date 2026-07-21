import { checkAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import VisitTimelineClient from './VisitTimelineClient';

export const dynamic = 'force-dynamic';

export default async function VisitTimelinePage({ params }) {
  const isAuthenticated = await checkAuth();

  if (!isAuthenticated) {
    redirect('/dashboard/login');
  }

  const resolvedParams = await params;
  return <VisitTimelineClient visitId={resolvedParams.id} />;
}
