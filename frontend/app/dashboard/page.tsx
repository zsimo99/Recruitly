'use client';

import { isLocked } from '@/components/dashboard/app-shell';
import { CompanyPending } from '@/components/dashboard/company-pending';
import { AdminOverview } from '@/components/dashboard/overview-admin';
import { CandidateOverview } from '@/components/dashboard/overview-candidate';
import { StaffOverview } from '@/components/dashboard/overview-staff';
import { useAuth } from '@/lib/auth';

export default function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === 'admin') return <AdminOverview user={user} />;
  if (user.role === 'candidate') return <CandidateOverview user={user} />;
  if (isLocked(user)) return <CompanyPending user={user} />;
  return <StaffOverview user={user} />;
}
