'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { EASE } from './ui';

/** Fades and lifts each page in on navigation (used by route templates). */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
      {children}
    </motion.div>
  );
}
