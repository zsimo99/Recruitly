'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, openCv, STAGES, type Application, type Job, type Stage, type User } from '@/lib/api';

export default function StaffDashboard({ user }: { user: User }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selected, setSelected] = useState<Job | null>(null);
  const [error, setError] = useState('');

  const loadJobs = useCallback(() => api<Job[]>('/jobs/company').then(setJobs, (e) => setError(e.message)), []);
  useEffect(() => { loadJobs(); }, [loadJobs]);

  async function createJob(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await api('/jobs', { method: 'POST', json: Object.fromEntries(new FormData(form)) });
      form.reset();
      loadJobs();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function toggle(job: Job) {
    await api(`/jobs/${job.id}`, { method: 'PATCH', json: { status: job.status === 'open' ? 'closed' : 'open' } });
    loadJobs();
  }

  return (
    <>
      <h1>Recruiting</h1>
      {error && <p className="error">{error}</p>}

      <div className="card">
        <h3>Job listings</h3>
        {jobs.map((job) => (
          <div key={job.id} className="row">
            <button className="link" onClick={() => setSelected(job)}>{job.title}</button>
            <span className="muted">{job.location} · {job.status}</span>
            <button className="link" onClick={() => toggle(job)}>{job.status === 'open' ? 'Close' : 'Reopen'}</button>
          </div>
        ))}
        <details style={{ marginTop: '.8rem' }}>
          <summary>New job</summary>
          <form onSubmit={createJob}>
            <input name="title" placeholder="Title" required />
            <input name="location" placeholder="Location (default: Remote)" />
            <textarea name="description" rows={4} placeholder="Description" required />
            <button>Publish</button>
          </form>
        </details>
      </div>

      {selected && <Pipeline key={selected.id} job={selected} />}
      {user.role === 'admin' && <Team />}
    </>
  );
}

function Pipeline({ job }: { job: Job }) {
  const [apps, setApps] = useState<Application[]>([]);
  const [scheduling, setScheduling] = useState<Application | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => api<Application[]>(`/jobs/${job.id}/applications`).then(setApps), [job.id]);
  useEffect(() => { load(); }, [load]);

  const run = (p: Promise<unknown>) => p.then(load, (e) => setError(e.message));
  const move = (app: Application, stage: Stage) =>
    run(api(`/applications/${app.id}/stage`, { method: 'PATCH', json: { stage } }));

  function schedule(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(api(`/applications/${scheduling!.id}/interviews`, {
      method: 'POST',
      json: {
        scheduledAt: new Date(String(f.get('scheduledAt'))).toISOString(),
        durationMinutes: Number(f.get('durationMinutes')),
        location: f.get('location'),
      },
    }).then(() => setScheduling(null)));
  }

  return (
    <div className="card">
      <h3>Pipeline: {job.title}</h3>
      {error && <p className="error">{error}</p>}
      <div className="board">
        {STAGES.map((stage) => (
          <div key={stage}>
            <h4>{stage} ({apps.filter((a) => a.stage === stage).length})</h4>
            {apps.filter((a) => a.stage === stage).map((app) => (
              <div className="card" key={app.id}>
                <strong>{app.candidate?.name}</strong>
                <div className="muted">{app.candidate?.email}</div>
                {app.coverLetter && <p className="muted">{app.coverLetter.slice(0, 120)}</p>}
                <button className="link" onClick={() => openCv(app).catch((e) => setError(e.message))}>Download CV</button>
                <select value={app.stage} onChange={(e) => move(app, e.target.value as Stage)}>
                  {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button className="link" onClick={() => setScheduling(app)}>Schedule interview</button>
                {app.interviews?.map((i) => (
                  <div key={i.id} className="muted">📅 {new Date(i.scheduledAt).toLocaleString()}</div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>

      {scheduling && (
        <form onSubmit={schedule} style={{ marginTop: '1rem' }}>
          <h4>Interview with {scheduling.candidate?.name}</h4>
          <input name="scheduledAt" type="datetime-local" required />
          <input name="durationMinutes" type="number" min={15} max={480} defaultValue={60} />
          <input name="location" placeholder="Room or meeting link" />
          <div className="row">
            <button>Schedule & notify candidate</button>
            <button type="button" className="link" onClick={() => setScheduling(null)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}

function Team() {
  const [members, setMembers] = useState<User[]>([]);
  const [error, setError] = useState('');
  const load = useCallback(() => api<User[]>('/users').then(setMembers), []);
  useEffect(() => { load(); }, [load]);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await api('/users', { method: 'POST', json: Object.fromEntries(new FormData(form)) });
      form.reset();
      setError('');
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="card">
      <h3>Team</h3>
      {members.map((m) => <div key={m.id}>{m.name} <span className="muted">{m.email} · {m.role}</span></div>)}
      <details style={{ marginTop: '.8rem' }}>
        <summary>Add a team member</summary>
        <form onSubmit={add}>
          <input name="name" placeholder="Name" required />
          <input name="email" type="email" placeholder="Email" required />
          <input name="password" type="password" placeholder="Temporary password" minLength={8} required />
          <select name="role" defaultValue="recruiter">
            <option value="recruiter">Recruiter</option>
            <option value="admin">Admin</option>
          </select>
          <button>Add</button>
          {error && <p className="error">{error}</p>}
        </form>
      </details>
    </div>
  );
}
