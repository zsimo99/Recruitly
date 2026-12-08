'use client';

import { ArrowRight, Briefcase } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { api, type Job } from '@/lib/api';
import { JobCard, JobCardSkeleton } from '../job-card';
import { ButtonLink, EASE, EmptyState } from '../ui';
import { SectionHead } from './reveal';

export function LatestJobs() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  useEffect(() => {
    api<Job[]>('/jobs').then(setJobs, () => setJobs([]));
  }, []);

  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container">
        <SectionHead eyebrow="Open roles" title="Fresh opportunities, right now" sub="Live listings from verified companies on HireFlow." />
        {jobs === null ? (
          <div className="jobs-grid">{Array.from({ length: 4 }, (_, i) => <JobCardSkeleton key={i} />)}</div>
        ) : jobs.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={<Briefcase size={24} />}
              title="No open roles yet"
              action={<ButtonLink href="/register?type=company" variant="primary">Post the first job</ButtonLink>}
            >
              Be the first company to publish a role on HireFlow.
            </EmptyState>
          </div>
        ) : (
          <>
            <div className="jobs-grid">
              {jobs.slice(0, 6).map((job, i) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.6, delay: (i % 2) * 0.08 + Math.floor(i / 2) * 0.06, ease: EASE }}
                >
                  <JobCard job={job} />
                </motion.div>
              ))}
            </div>
            <div className="row" style={{ justifyContent: 'center', marginTop: 32 }}>
              <ButtonLink href="/jobs" iconRight={<ArrowRight size={16} className="icon-nudge" />}>
                View all {jobs.length} open roles
              </ButtonLink>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
