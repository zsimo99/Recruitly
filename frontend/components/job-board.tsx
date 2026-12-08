'use client';

import { Search, SearchX, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { api, type Job } from '@/lib/api';
import { pluralize } from '@/lib/format';
import { JobCard, JobCardSkeleton } from './job-card';
import { Aurora } from './marketing/aurora';
import { Alert, Button, EASE, EmptyState, Input, Segmented } from './ui';

type Where = 'all' | 'remote' | 'onsite';
const isRemote = (job: Job) => /remote/i.test(job.location);

export function JobBoard() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [where, setWhere] = useState<Where>('all');

  useEffect(() => {
    api<Job[]>('/jobs').then(setJobs, (e: Error) => {
      setError(e.message);
      setJobs([]);
    });
  }, []);

  const filtered = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return (jobs ?? []).filter((job) => {
      const text = `${job.title} ${job.company?.name ?? ''} ${job.location}`.toLowerCase();
      const place = where === 'all' || (where === 'remote' ? isRemote(job) : !isRemote(job));
      return place && terms.every((t) => text.includes(t));
    });
  }, [jobs, query, where]);

  const remoteCount = jobs?.filter(isRemote).length ?? 0;

  return (
    <>
      <section className="page-hero">
        <Aurora />
        <div className="container" style={{ position: 'relative' }}>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
            Find your <span className="gradient-text">next role</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08, ease: EASE }}>
            {jobs ? `${pluralize(jobs.length, 'open position')} from verified companies.` : 'Loading open positions…'}
          </motion.p>
          <motion.div className="search-bar" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.16, ease: EASE }}>
            <Input
              label="Search jobs"
              hideLabel
              type="search"
              placeholder="Search by title, company or location"
              icon={<Search size={18} />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              trailing={
                query ? (
                  <button type="button" className="icon-btn" onClick={() => setQuery('')} aria-label="Clear search">
                    <X size={16} />
                  </button>
                ) : undefined
              }
            />
            <Segmented
              id="where"
              label="Location"
              value={where}
              onChange={setWhere}
              options={[
                { value: 'all', label: 'All', count: jobs?.length ?? 0 },
                { value: 'remote', label: 'Remote', count: remoteCount },
                { value: 'onsite', label: 'On-site', count: (jobs?.length ?? 0) - remoteCount },
              ]}
            />
          </motion.div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 40 }}>
        {error && <Alert>{error}</Alert>}
        {jobs === null ? (
          <div className="jobs-grid">{Array.from({ length: 6 }, (_, i) => <JobCardSkeleton key={i} />)}</div>
        ) : filtered.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={<SearchX size={24} />}
              title={jobs.length ? 'No jobs match your search' : 'No open positions yet'}
              action={
                jobs.length ? (
                  <Button onClick={() => { setQuery(''); setWhere('all'); }}>Clear filters</Button>
                ) : undefined
              }
            >
              {jobs.length ? 'Try a different keyword or location.' : 'Check back soon — new roles are posted every week.'}
            </EmptyState>
          </div>
        ) : (
          <motion.div className="jobs-grid" layout>
            <AnimatePresence mode="popLayout">
              {filtered.map((job, i) => (
                <motion.div
                  key={job.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.45, delay: Math.min(i, 8) * 0.04, ease: EASE } }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                >
                  <JobCard job={job} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </>
  );
}
