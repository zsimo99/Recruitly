'use client';

import { CalendarCheck, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { Avatar, EASE, StageBadge } from '../ui';

export function AuthVisual() {
  const pop = (delay: number) => ({
    initial: { opacity: 0, y: 30, scale: 0.92 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 0.8, delay, ease: EASE },
  });
  return (
    <aside className="auth-visual" aria-hidden>
      <div className="grid-bg" />
      <motion.h2 {...pop(0.1)}>
        Where great teams meet <span className="gradient-text">great people.</span>
      </motion.h2>
      <motion.p {...pop(0.2)}>Post roles, review CVs, schedule interviews and hire — with every candidate kept in the loop.</motion.p>
      <div className="auth-floats">
        <motion.div {...pop(0.35)} style={{ position: 'absolute', left: 0, top: 0 }}>
          <div className="float-card">
            <Avatar name="Maya Chen" size={38} />
            <div>
              <strong>Maya Chen</strong>
              <small>Senior Frontend Engineer</small>
            </div>
            <StageBadge stage="interview" />
          </div>
        </motion.div>
        <motion.div {...pop(0.5)} style={{ position: 'absolute', right: 0, top: 92 }}>
          <div className="float-card" style={{ animationDelay: '-2s' }}>
            <span className="toast-icon" style={{ color: 'var(--st-interview)', background: 'rgba(226,77,139,.14)' }}><CalendarCheck size={16} /></span>
            <div>
              <strong>Interview scheduled</strong>
              <small>Thu, 10:00 · Video call</small>
            </div>
          </div>
        </motion.div>
        <motion.div {...pop(0.65)} style={{ position: 'absolute', left: 40, top: 188 }}>
          <div className="float-card" style={{ animationDelay: '-4s' }}>
            <span className="toast-icon" style={{ color: 'var(--st-hired)', background: 'rgba(0,168,136,.14)' }}><ShieldCheck size={16} /></span>
            <div>
              <strong>Nebula Labs approved</strong>
              <small>You can now post jobs</small>
            </div>
          </div>
        </motion.div>
      </div>
    </aside>
  );
}
