'use client';

import {
  Briefcase,
  Building2,
  CalendarDays,
  ExternalLink,
  FileText,
  Kanban,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Search,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import type { Role, User } from '@/lib/api';
import { ROLE_LABEL, useAuth } from '@/lib/auth';
import { Logo, LogoMark } from '../logo';
import { Avatar, cls, CompanyStatusBadge, Skeleton } from '../ui';

interface NavItem { href: string; label: string; icon: LucideIcon; external?: boolean }

const OVERVIEW: NavItem = { href: '/dashboard', label: 'Overview', icon: LayoutDashboard };
const STAFF: NavItem[] = [
  OVERVIEW,
  { href: '/dashboard/jobs', label: 'Jobs', icon: Briefcase },
  { href: '/dashboard/pipeline', label: 'Pipeline', icon: Kanban },
  { href: '/dashboard/interviews', label: 'Interviews', icon: CalendarDays },
];
const NAV: Record<Role, NavItem[]> = {
  admin: [OVERVIEW, { href: '/dashboard/companies', label: 'Companies', icon: Building2 }],
  company: [...STAFF, { href: '/dashboard/team', label: 'Team', icon: Users }],
  recruiter: STAFF,
  candidate: [
    OVERVIEW,
    { href: '/dashboard/applications', label: 'Applications', icon: FileText },
    { href: '/dashboard/interviews', label: 'Interviews', icon: CalendarDays },
    { href: '/jobs', label: 'Browse jobs', icon: Search, external: true },
  ],
};

export const isStaff = (u: User) => u.role === 'company' || u.role === 'recruiter';
export const isLocked = (u: User) => isStaff(u) && u.company?.status !== 'approved';

export function AppShell({ children }: { children: ReactNode }) {
  const { user, ready, refresh, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [synced, setSynced] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);

  // Refresh once so the company's approval status is current.
  useEffect(() => {
    if (ready) refresh().finally(() => setSynced(true));
  }, [ready, refresh]);

  useEffect(() => setMobileOpen(false), [pathname]);

  if (!ready || !user || !synced) return <ShellLoading />;

  const locked = isLocked(user);
  const active = (href: string) => (href === '/dashboard' ? pathname === href : pathname.startsWith(href));

  return (
    <div className="app-shell">
      <aside className={cls('sidebar', mobileOpen && 'open')} aria-label="Dashboard navigation">
        <Logo href="/" />
        {user.company && (
          <div className="sidebar-company">
            <Avatar name={user.company.name} size={34} square />
            <div className="truncate" style={{ flex: 1 }}>
              <strong className="truncate" style={{ display: 'block', fontSize: 13.5 }}>{user.company.name}</strong>
              <CompanyStatusBadge status={user.company.status} />
            </div>
          </div>
        )}
        <div>
          <div className="sidebar-section">{user.role === 'admin' ? 'Administration' : 'Workspace'}</div>
          <nav className="sidebar-nav">
            {NAV[user.role].map(({ href, label, icon: Icon, external }) => {
              const isActive = active(href);
              const disabled = locked && href !== '/dashboard';
              return (
                <Link
                  key={href}
                  href={href}
                  className={cls('nav-item', isActive && 'active', disabled && 'locked')}
                  aria-current={isActive ? 'page' : undefined}
                  aria-disabled={disabled || undefined}
                  tabIndex={disabled ? -1 : undefined}
                >
                  {isActive && (
                    <>
                      <motion.span layoutId="sidebar-pill" className="nav-pill" transition={{ type: 'spring', bounce: 0.18, duration: 0.5 }} />
                      <motion.span layoutId="sidebar-bar" className="nav-bar" transition={{ type: 'spring', bounce: 0.18, duration: 0.5 }} />
                    </>
                  )}
                  <Icon size={17} />
                  <span>{label}</span>
                  {disabled ? <Lock size={13} className="nav-end" /> : external ? <ExternalLink size={13} className="nav-end" /> : null}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="sidebar-user">
          <Avatar name={user.name} size={36} />
          <div className="sidebar-user-info">
            <strong className="truncate">{user.name}</strong>
            <small className="truncate">{ROLE_LABEL[user.role]}</small>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Sign out"
            title="Sign out"
            onClick={() => {
              signOut();
              router.push('/');
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="mobile-nav-backdrop" onClick={() => setMobileOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        )}
      </AnimatePresence>

      <div className="app-main">
        <header className="app-topbar">
          <button type="button" className="icon-btn" onClick={() => setMobileOpen(true)} aria-label="Open navigation" aria-expanded={mobileOpen}>
            <Menu size={20} />
          </button>
          <Link href="/dashboard" className="brand" style={{ fontSize: 16 }}>
            <LogoMark size={26} /> HireFlow
          </Link>
        </header>
        <div className="app-glow" aria-hidden />
        <div className="app-main-inner">{children}</div>
      </div>
    </div>
  );
}

function ShellLoading() {
  return (
    <div className="app-shell" aria-busy="true">
      <aside className="sidebar">
        <Skeleton width={130} height={30} />
        <div className="stack-sm" style={{ marginTop: 24 }}>
          {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} height={36} radius={10} />)}
        </div>
      </aside>
      <div className="app-main">
        <div className="app-main-inner stack">
          <Skeleton width={260} height={34} />
          <div className="stats">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} height={110} radius={14} />)}</div>
          <Skeleton height={320} radius={14} />
        </div>
      </div>
    </div>
  );
}
