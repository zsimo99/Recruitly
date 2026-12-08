'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, type Job } from '@/lib/api';

export default function JobBoard() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { api<Job[]>('/jobs').then(setJobs, (e) => setError(e.message)); }, []);

  return (
    <>
      <h1>Open positions</h1>
      {error && <p className="error">{error}</p>}
      {jobs?.length === 0 && <p className="muted">No open positions yet.</p>}
      {jobs?.map((job) => (
        <div className="card" key={job.id}>
          <Link href={`/jobs/${job.id}`}><strong>{job.title}</strong></Link>
          <div className="muted">{job.company?.name} · {job.location}</div>
        </div>
      ))}
    </>
  );
}
