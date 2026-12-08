'use client';

import { ArrowRight, ChevronRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ROLE_LABEL, useAuth } from '@/lib/auth';
import { Logo } from './logo';
import { Avatar, ButtonLink, cls, Skeleton } from './ui';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/jobs', label: 'Jobs' },
  { href: '/#features', label: 'Features' },
  { href: '/#how-it-works', label: 'How it works' },
];

export function SiteHeader() {
  const { user, ready } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    const onResize = () => window.innerWidth > 860 && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : !href.includes('#') && pathname.startsWith(href));

  return (
    <header className={cls('site-header', (scrolled || menuOpen) && 'scrolled')}>
      <div className="container site-header-inner">
        <Logo />
        <nav className="site-nav" aria-label="Main">
          {LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link key={link.href} href={link.href} className={cls('site-nav-link', active && 'active')} aria-current={active ? 'page' : undefined}>
                {active && <motion.span layoutId="site-nav-pill" className="site-nav-pill" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} />}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="site-actions">
          {!ready ? (
            <Skeleton width={170} height={34} radius={9} />
          ) : user ? (
            <>
              <ButtonLink href="/dashboard" variant="primary" size="sm" icon={<LayoutDashboard size={15} />} className="hide-sm">Dashboard</ButtonLink>
              <UserMenu />
            </>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm" className="hide-sm">Sign in</ButtonLink>
              <ButtonLink href="/register" variant="primary" size="sm" iconRight={<ArrowRight size={15} className="icon-nudge" />}>Get started</ButtonLink>
            </>
          )}
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={menuOpen ? 'x' : 'menu'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                {menuOpen ? <X size={19} /> : <Menu size={19} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="scrim"
            className="mobile-scrim"
            aria-hidden
            onClick={() => setMenuOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
        {menuOpen && (
          <motion.nav
            key="nav"
            id="mobile-nav"
            className="mobile-nav"
            aria-label="Main"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {LINKS.map((link, i) => (
              <motion.div key={link.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 + i * 0.05 }}>
                <Link href={link.href} aria-current={isActive(link.href) ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                  {link.label} <ChevronRight size={17} />
                </Link>
              </motion.div>
            ))}
            {ready && (
              <motion.div className="mobile-nav-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
                {user ? (
                  <ButtonLink href="/dashboard" variant="primary" icon={<LayoutDashboard size={16} />} onClick={() => setMenuOpen(false)}>Open dashboard</ButtonLink>
                ) : (
                  <>
                    <ButtonLink href="/login" onClick={() => setMenuOpen(false)}>Sign in</ButtonLink>
                    <ButtonLink href="/register" variant="primary" onClick={() => setMenuOpen(false)}>Get started</ButtonLink>
                  </>
                )}
              </motion.div>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function UserMenu() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;
  return (
    <div className="user-menu" ref={ref}>
      <button type="button" className="user-menu-trigger" aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" onClick={() => setOpen((o) => !o)}>
        <Avatar name={user.name} size={30} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="dropdown"
            role="menu"
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
          >
            <div className="dropdown-head">
              <strong>{user.name}</strong>
              <div className="small muted truncate">{user.email}</div>
              <span className="badge badge-brand" style={{ marginTop: 10 }}>{ROLE_LABEL[user.role]}</span>
            </div>
            <Link href="/dashboard" role="menuitem" className="dropdown-item" onClick={() => setOpen(false)}>
              <LayoutDashboard size={16} /> Dashboard
            </Link>
            <button
              type="button"
              role="menuitem"
              className="dropdown-item"
              onClick={() => {
                signOut();
                setOpen(false);
                router.push('/');
              }}
            >
              <LogOut size={16} /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
