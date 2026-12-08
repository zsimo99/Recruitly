'use client';

import { Check, Hourglass, Rocket, ShieldX } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import type { User } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { confetti } from '@/lib/confetti';
import { fmtDate } from '@/lib/format';
import { useToast } from '../toast';
import { cls, EASE } from '../ui';

const POLL_MS = 8000;

/** Shown to company users until the platform admin approves their company. */
export function CompanyPending({ user }: { user: User }) {
  const rejected = user.company?.status === 'rejected';
  const { refresh } = useAuth();
  const toast = useToast();

  // Poll while under review: the moment an admin approves, the dashboard unlocks with a celebration.
  useEffect(() => {
    if (rejected) return;
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      const u = await refresh();
      if (u?.company?.status === 'approved') {
        confetti();
        toast.success(`${u.company.name} is approved! 🎉`, 'Your workspace is unlocked — post your first job.');
      }
    };
    const id = window.setInterval(check, POLL_MS);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, [rejected, refresh, toast]);

  const steps = [
    { title: 'Account created', text: user.company?.createdAt ? `Registered ${fmtDate(user.company.createdAt)}` : 'Your company is registered', state: 'done' },
    rejected
      ? { title: 'Not approved', text: 'An administrator declined this company', state: 'rejected' }
      : { title: 'Under review', text: 'An administrator is checking your company', state: 'current' },
    { title: 'Start hiring', text: 'Post jobs, invite recruiters and review CVs', state: 'todo' },
  ];
  return (
    <motion.div className="card status-hero" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
      <div className="aurora" aria-hidden style={{ opacity: 0.5 }}>
        <span className="aurora-blob a" style={{ top: -500 }} />
      </div>
      <motion.div
        className={cls('status-icon', rejected && 'rejected')}
        initial={{ scale: 0.6, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', bounce: 0.5, duration: 0.9 }}
      >
        {rejected ? <ShieldX size={32} /> : <Hourglass size={32} />}
      </motion.div>
      <h1 style={{ fontSize: 28, position: 'relative' }}>
        {rejected ? `${user.company?.name} wasn’t approved` : `${user.company?.name} is under review`}
      </h1>
      <p className="muted" style={{ maxWidth: 520, margin: '12px auto 0', position: 'relative' }}>
        {rejected
          ? 'Unfortunately an administrator declined this company registration, so it can’t post jobs or review candidates. Contact support if you think this is a mistake.'
          : 'Thanks for registering! Every company on HireFlow is verified by an administrator to keep the platform trustworthy. We’ll email you the moment you’re approved — this page updates automatically.'}
      </p>
      {!rejected && (
        <p className="live-check">
          <span className="live-dot" aria-hidden /> Checking for approval…
        </p>
      )}
      <div className="timeline">
        {steps.map((s, i) => (
          <motion.div
            key={s.title}
            className={cls('timeline-step', s.state === 'rejected' ? 'todo' : s.state)}
            style={s.state === 'rejected' ? { borderColor: 'rgba(248,113,113,.35)' } : undefined}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 + i * 0.12, ease: EASE }}
          >
            <div className="row">
              <span className="timeline-dot">
                {s.state === 'done' && <Check size={12} strokeWidth={3} />}
                {s.state === 'todo' && i === 2 && <Rocket size={10} style={{ color: 'var(--text-3)' }} />}
              </span>
              <strong>{s.title}</strong>
            </div>
            <p>{s.text}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
