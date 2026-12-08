'use client';

import { motion } from 'motion/react';
import type { Stage } from '@/lib/api';
import { FUNNEL, STAGE_META } from '@/lib/stages';
import { cls, EASE } from './ui';

/** Horizontal progress through the pipeline for one application. */
export function StageTracker({ stage }: { stage: Stage }) {
  const rejected = stage === 'rejected';
  const current = FUNNEL.indexOf(stage);
  return (
    <div className={cls('tracker', rejected && 'rejected')} role="img" aria-label={rejected ? 'Application not selected' : `Stage ${current + 1} of 5: ${STAGE_META[stage].label}`}>
      {FUNNEL.map((s, i) => (
        <div key={s} className={cls('tracker-step', i === current && 'current')}>
          <div className="tracker-bar">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: rejected ? (i === 0 ? 1 : 0) : i <= current ? 1 : 0 }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: EASE }}
            />
          </div>
          <small>{STAGE_META[s].label}</small>
        </div>
      ))}
    </div>
  );
}
