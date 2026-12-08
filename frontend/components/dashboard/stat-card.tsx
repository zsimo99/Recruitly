'use client';

import { animate, motion, useInView, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { EASE } from '../ui';

/** KPI tile: label, a value that counts up when it scrolls into view, and an optional hint. */
export function StatCard({ label, value, icon, hint, index = 0 }: { label: string; value: number; icon: ReactNode; hint?: ReactNode; index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const count = useMotionValue(0);
  const text = useTransform(count, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration: 1.2, ease: EASE });
    return () => controls.stop();
  }, [inView, value, count]);

  return (
    <motion.div
      ref={ref}
      className="stat"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: EASE }}
    >
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" aria-hidden>{icon}</span>
      </div>
      <motion.span className="stat-value" aria-label={`${value}`}>{text}</motion.span>
      {hint && <span className="stat-hint">{hint}</span>}
    </motion.div>
  );
}
