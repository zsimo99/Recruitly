'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { session, type User } from '@/lib/api';

export default function Nav() {
  const [user, setUser] = useState<User | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => setUser(session.user), [pathname]);

  return (
    <header>
      <Link href="/" className="brand">HireFlow</Link>
      <Link href="/">Jobs</Link>
      {user ? (
        <>
          <Link href="/dashboard">Dashboard</Link>
          <span className="muted">{user.name} ({user.role})</span>
          <button className="link" onClick={() => { session.clear(); router.push('/'); }}>Log out</button>
        </>
      ) : (
        <>
          <Link href="/login">Log in</Link>
          <Link href="/register">Sign up</Link>
        </>
      )}
    </header>
  );
}
