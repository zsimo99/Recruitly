'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, session, type User } from '@/lib/api';
import AdminDashboard from './admin';
import CandidateDashboard from './candidate';
import StaffDashboard from './staff';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!session.user) return router.replace('/login');
    // Refresh from the server so a company's approval shows up without logging in again.
    api<User>('/auth/me').then(
      (u) => { session.update(u); setUser(u); },
      () => { session.clear(); router.replace('/login'); },
    );
  }, [router]);

  if (!user) return null;
  if (user.role === 'admin') return <AdminDashboard />;
  if (user.role === 'candidate') return <CandidateDashboard />;
  if (user.company?.status !== 'approved') return <AwaitingApproval user={user} />;
  return <StaffDashboard user={user} />;
}

function AwaitingApproval({ user }: { user: User }) {
  const rejected = user.company?.status === 'rejected';
  return (
    <div className="card">
      <h1>{user.company?.name}</h1>
      {rejected ? (
        <p>Your company registration was <strong>not approved</strong>. Contact support if you think this is a mistake.</p>
      ) : (
        <>
          <p>Thanks for registering! Your company is <strong>awaiting approval</strong> by an administrator.</p>
          <p className="muted">You'll get an email once it's reviewed. After approval you can post jobs and review candidates.</p>
        </>
      )}
    </div>
  );
}
