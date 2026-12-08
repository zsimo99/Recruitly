'use client';

import { ArrowRight, Search } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getDemoInfo } from '@/lib/api';
import { ButtonLink, cls, EASE } from '../ui';
import { Aurora } from './aurora';
import { PipelinePreview } from './pipeline-preview';

const WORDS = ['Hiring,', 'beautifully', 'orchestrated.'];

export function Hero() {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    getDemoInfo().then((d) => setDemo(d.enabled));
  }, []);

  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: EASE },
  });

  return (
    <section className="hero">
      <Aurora />
      <div className="container hero-inner">
        <motion.div {...fade(0)}>
          <Link href="/#how-it-works" className="eyebrow-pill">
            <span className="eyebrow-tag">New</span>
            Verified companies with admin approval
            <ArrowRight size={14} />
          </Link>
        </motion.div>
        <h1 className="hero-title">
          {WORDS.map((word, i) => (
            <motion.span
              key={word}
              className={cls('hero-word', i === 1 && 'gradient-text')}
              initial={{ opacity: 0, y: 28, filter: 'blur(14px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, delay: 0.12 + i * 0.14, ease: EASE }}
            >
              {word}
            </motion.span>
          ))}
        </h1>
        <motion.p className="hero-sub" {...fade(0.5)}>
          HireFlow brings companies and candidates together — job listings, CV uploads, a drag‑and‑drop pipeline,
          interview scheduling and email updates, all in one beautiful workspace.
        </motion.p>
        <motion.div className="hero-ctas" {...fade(0.62)}>
          <ButtonLink href="/register?type=company" variant="primary" size="lg" iconRight={<ArrowRight size={18} className="icon-nudge" />}>
            Start hiring
          </ButtonLink>
          <ButtonLink href="/jobs" size="lg" icon={<Search size={18} />}>
            Browse open roles
          </ButtonLink>
        </motion.div>
        <motion.p className="hero-note" {...fade(0.74)}>
          {demo ? (
            <>
              Just exploring? <Link href="/login#demo">Try the live demo</Link> — one click, no sign-up.
            </>
          ) : (
            <>Free to sign up. Companies are verified before they can post.</>
          )}
        </motion.p>
      </div>
      <PipelinePreview />
    </section>
  );
}
