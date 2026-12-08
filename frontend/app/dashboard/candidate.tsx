'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, type Application } from '@/lib/api';

export default function CandidateDashboard() {
  const [apps, setApps] = useState<Application[]>([]);
  const [error, setError] = useState('');
  useEffect(() => { api<Application[]>('/applications/mine').then(setApps, (e) => setError(e.message)); }, []);

  return (
    <>
      <h1>My applications</h1>
      {error && <p className="error">{error}</p>}
      {apps.length === 0 && <p className="muted">No applications yet. <Link href="/">Browse jobs</Link>.</p>}
      {apps.map((app) => (
        <div className="card" key={app.id}>
          <strong>{app.job?.title}</strong> <span className="muted">at {app.job?.company?.name}</span>
          <div>Stage: <strong style={{ textTransform: 'capitalize' }}>{app.stage}</strong></div>
          {app.interviews?.map((i) => (
            <div key={i.id} className="muted">
              Interview: {new Date(i.scheduledAt).toLocaleString()} ({i.durationMinutes} min){i.location && ` · ${i.location}`}
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
