'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { api, session, type Job, type User } from '@/lib/api';

export default function JobPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setUser(session.user);
    api<Job>(`/jobs/${id}`).then(setJob, (e) => setError(e.message));
  }, [id]);

  async function apply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    try {
      await api(`/jobs/${id}/applications`, { method: 'POST', body: new FormData(e.currentTarget) });
      setStatus('Application sent! Check your email for confirmation.');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (!job) return <p className={error ? 'error' : 'muted'}>{error || 'Loading…'}</p>;
  return (
    <>
      <h1>{job.title}</h1>
      <p className="muted">{job.company?.name} · {job.location}</p>
      <div className="card" style={{ whiteSpace: 'pre-wrap' }}>{job.description}</div>

      {status ? <p>{status}</p> : user?.role === 'candidate' ? (
        <form onSubmit={apply}>
          <h3>Apply</h3>
          <label>CV (PDF, DOC or DOCX, max 5 MB)<br /><input type="file" name="cv" accept=".pdf,.doc,.docx" required /></label>
          <textarea name="coverLetter" rows={5} placeholder="Cover letter (optional)" />
          <button>Submit application</button>
          {error && <p className="error">{error}</p>}
        </form>
      ) : !user ? (
        <p><Link href="/login">Log in</Link> or <Link href="/register">sign up</Link> as a candidate to apply.</p>
      ) : null}
    </>
  );
}
