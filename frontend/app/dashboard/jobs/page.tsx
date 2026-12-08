'use client';

import { Briefcase, Kanban, MapPin, Pencil, Plus, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { RoleGate } from '@/components/dashboard/role-gate';
import { Modal } from '@/components/modal';
import { useToast } from '@/components/toast';
import { Alert, Button, ButtonLink, EASE, EmptyState, Input, JobStatusBadge, PageHeader, Skeleton, Switch, Textarea } from '@/components/ui';
import { api, type Job } from '@/lib/api';
import { pluralize, timeAgo } from '@/lib/format';

export default function JobsPage() {
  return (
    <RoleGate roles={['company', 'recruiter']}>
      <Suspense>
        <JobsManager />
      </Suspense>
    </RoleGate>
  );
}

function JobsManager() {
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [editing, setEditing] = useState<Job | 'new' | null>(params.get('new') ? 'new' : null);

  useEffect(() => {
    api<Job[]>('/jobs/company').then(setJobs, (e: Error) => toast.error('Could not load jobs', e.message));
  }, [toast]);

  const close = () => {
    setEditing(null);
    if (params.get('new')) router.replace('/dashboard/jobs');
  };

  async function toggle(job: Job) {
    const status = job.status === 'open' ? 'closed' : 'open';
    setJobs((js) => js?.map((j) => (j.id === job.id ? { ...j, status } : j)) ?? null);
    try {
      await api(`/jobs/${job.id}`, { method: 'PATCH', json: { status } });
      toast.success(status === 'open' ? 'Job reopened' : 'Job closed', status === 'open' ? `${job.title} is back on the job board.` : `${job.title} no longer accepts applications.`);
    } catch (e) {
      setJobs((js) => js?.map((j) => (j.id === job.id ? { ...j, status: job.status } : j)) ?? null);
      toast.error('Could not update job', (e as Error).message);
    }
  }

  function saved(job: Job, isNew: boolean) {
    setJobs((js) => (isNew ? [{ ...job, applicationCount: 0 }, ...(js ?? [])] : js?.map((j) => (j.id === job.id ? { ...j, ...job } : j)) ?? null));
    toast.success(isNew ? 'Job published 🚀' : 'Job updated', isNew ? `${job.title} is now live on the job board.` : undefined);
    close();
  }

  const open = jobs?.filter((j) => j.status === 'open').length ?? 0;

  return (
    <>
      <PageHeader
        title="Jobs"
        description={jobs ? `${pluralize(open, 'open position')} · ${jobs.length - open} closed` : 'Your job listings'}
        actions={<Button variant="primary" icon={<Plus size={16} />} onClick={() => setEditing('new')}>New job</Button>}
      />
      {!jobs ? (
        <div className="card stack">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} height={56} radius={10} />)}</div>
      ) : !jobs.length ? (
        <div className="card">
          <EmptyState icon={<Briefcase size={24} />} title="No jobs yet" action={<Button variant="primary" icon={<Plus size={16} />} onClick={() => setEditing('new')}>Post your first job</Button>}>
            Publish a role and it appears on the public job board right away.
          </EmptyState>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <AnimatePresence initial={false}>
            {jobs.map((job, i) => (
              <motion.div key={job.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03, ease: EASE }} className="company-row">
                <span className="stat-icon" style={{ width: 42, height: 42, borderRadius: 12 }}><Briefcase size={18} /></span>
                <div className="list-item-main">
                  <div className="row" style={{ gap: 10 }}>
                    <Link href={`/jobs/${job.id}`} className="list-item-title">{job.title}</Link>
                    <JobStatusBadge status={job.status} />
                  </div>
                  <div className="list-item-sub row" style={{ gap: 6 }}>
                    <MapPin size={13} /> {job.location} · posted {timeAgo(job.createdAt)}
                  </div>
                </div>
                <div className="row job-row-actions" style={{ gap: 10 }}>
                  <Link href={`/dashboard/pipeline?job=${job.id}`} className="chip" title="Open pipeline">
                    <Users size={14} /> {pluralize(job.applicationCount ?? 0, 'applicant')}
                  </Link>
                  <Switch checked={job.status === 'open'} onChange={() => toggle(job)} label={job.status === 'open' ? `Close ${job.title}` : `Reopen ${job.title}`} />
                  <Button size="sm" variant="ghost" icon={<Pencil size={14} />} onClick={() => setEditing(job)}>Edit</Button>
                  <ButtonLink size="sm" href={`/dashboard/pipeline?job=${job.id}`} icon={<Kanban size={14} />} className="hide-sm">Pipeline</ButtonLink>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal
        open={editing !== null}
        onClose={close}
        wide
        title={editing === 'new' ? 'Post a new job' : 'Edit job'}
        description={editing === 'new' ? 'It goes live on the public job board as soon as you publish.' : undefined}
      >
        {editing !== null && <JobForm job={editing === 'new' ? null : editing} onSaved={saved} onCancel={close} />}
      </Modal>
    </>
  );
}

function JobForm({ job, onSaved, onCancel }: { job: Job | null; onSaved(job: Job, isNew: boolean): void; onCancel(): void }) {
  const [form, setForm] = useState({ title: job?.title ?? '', location: job?.location ?? '', description: job?.description ?? '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const body = { ...form, location: form.location.trim() || 'Remote' };
      const result = job
        ? await api<Job>(`/jobs/${job.id}`, { method: 'PATCH', json: body })
        : await api<Job>('/jobs', { method: 'POST', json: body });
      onSaved(result, !job);
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <Input label="Job title" required placeholder="Senior Frontend Engineer" value={form.title} onChange={set('title')} autoFocus />
      <Input label="Location" icon={<MapPin size={16} />} placeholder="Remote, Berlin · Hybrid, …" hint="Leave empty for Remote." value={form.location} onChange={set('location')} />
      <Textarea
        label="Description"
        required
        rows={10}
        placeholder={'What the role is about…\n\nWhat you’ll do:\n\n- Build great things\n- Work with great people'}
        hint="Separate paragraphs with a blank line. Lines starting with “- ” become bullet points, and a line ending with “:” becomes a heading."
        value={form.description}
        onChange={set('description')}
      />
      {error && <Alert>{error}</Alert>}
      <div className="modal-foot">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" loading={loading}>{job ? 'Save changes' : 'Publish job'}</Button>
      </div>
    </form>
  );
}
