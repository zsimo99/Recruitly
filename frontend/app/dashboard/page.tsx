'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { session, type User } from '@/lib/api';
import CandidateDashboard from './candidate';
import StaffDashboard from './staff';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const u = session.user;
    if (!u) router.replace('/login');
    else setUser(u);
  }, [router]);

  if (!user) return null;
  return user.role === 'candidate' ? <CandidateDashboard /> : <StaffDashboard user={user} />;
}
