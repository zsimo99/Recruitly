'use client';

import { ArrowLeft, ArrowRight, Building2, Check, Clock, Kanban, Lock, MapPin, SearchX, Send, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Dropzone, validateCv } from '@/components/dropzone';
import { StageTracker } from '@/components/stage-tracker';
import { useToast } from '@/components/toast';
import { Alert, Avatar, Badge, Button, ButtonLink, EASE, EmptyState, JobStatusBadge, Skeleton, StageBadge, Textarea } from '@/components/ui';
import { api, type Application, type Job } from '@/lib/api';
import { ROLE_LABEL, useAuth } from '@/lib/auth';
import { confetti } from '@/lib/confetti';
import { timeAgo } from '@/lib/format';

export default function JobPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Job>(`/jobs/${id}`).then(
      (j) => {
        setJob(j);
        document.title = `${j.title} · ${j.company?.name} · HireFlow`;
      },
      (e: Error) => setError(e.message),
    );
  }, [id]);

  if (error) {
    return (
      <div className="container" style={{ padding: '80px 24px' }}>
        <div className="card">
          <EmptyState icon={<SearchX size={24} />} title="This job isn’t available" action={<ButtonLink href="/jobs">Browse open roles</ButtonLink>}>
            It may have been closed or removed by the company.
          </EmptyState>
        </div>
      </div>
    );
  }

  const appear = (delay: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: EASE } });

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 40 }}>
      <Link href="/jobs" className="row muted small" style={{ gap: 6, marginBottom: 28, display: 'inline-flex' }}>
        <ArrowLeft size={15} /> All jobs
      </Link>
      {!job ? (
        <JobSkeleton />
      ) : (
        <>
          <motion.div className="job-header" {...appear(0)}>
            <Avatar name={job.company?.name ?? job.title} size={76} square />
            <div style={{ minWidth: 0 }}>
              <h1>{job.title}</h1>
              <div className="job-meta">
                <span className="chip"><Building2 size={14} /> {job.company?.name}</span>
                <span className="chip"><MapPin size={14} /> {job.location}</span>
                <span className="chip"><Clock size={14} /> Posted {timeAgo(job.createdAt)}</span>
                {job.status === 'open' ? <Badge color="var(--st-hired)">Actively hiring</Badge> : <JobStatusBadge status={job.status} />}
              </div>
            </div>
          </motion.div>

          <div className="job-layout" style={{ marginTop: 32 }}>
            <motion.article className="card" style={{ padding: 28 }} {...appear(0.08)}>
              <h2 style={{ fontSize: 18, marginBottom: 18 }}>About the role</h2>
              <Description text={job.description} />
              <div className="alert alert-info" style={{ marginTop: 32 }}>
                <ShieldCheck size={16} />
                <div>
                  <strong>{job.company?.name} is a verified company.</strong> Every company on HireFlow is reviewed by an administrator before it can post jobs.
                </div>
              </div>
            </motion.article>
            <motion.aside className="apply-card" {...appear(0.16)}>
              <ApplyPanel job={job} />
            </motion.aside>
          </div>
        </>
      )}
    </div>
  );
}

/** Renders plain-text descriptions: blank lines split paragraphs, "- " lines become lists, "Title:" lines become headings. */
function Description({ text }: { text: string }) {
  return (
    <div className="prose">
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split('\n');
        if (lines.every((l) => /^\s*[-•*]\s+/.test(l))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.replace(/^\s*[-•*]\s+/, '')}</li>)}</ul>;
        }
        if (lines.length === 1 && block.trim().endsWith(':') && block.length < 80) return <h3 key={i}>{block.trim().slice(0, -1)}</h3>;
        return <p key={i} style={{ whiteSpace: 'pre-line' }}>{block}</p>;
      })}
    </div>
  );
}

function ApplyPanel({ job }: { job: Job }) {
  const { user, ready } = useAuth();
  const [existing, setExisting] = useState<Application | null | undefined>(undefined);

  useEffect(() => {
    if (!ready) return;
    if (user?.role !== 'candidate') return setExisting(null);
    api<Application[]>('/applications/mine').then(
      (apps) => setExisting(apps.find((a) => a.jobId === job.id) ?? null),
      () => setExisting(null),
    );
  }, [ready, user, job.id]);

  if (!ready || existing === undefined) {
    return (
      <div className="card stack">
        <Skeleton width="60%" height={20} />
        <Skeleton height={120} />
        <Skeleton height={44} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="card stack">
        <div>
          <h3 style={{ fontSize: 17 }}>Interested in this role?</h3>
          <p className="muted small" style={{ marginTop: 6 }}>Sign in or create a free candidate account to apply with your CV in seconds.</p>
        </div>
        <ButtonLink href={`/login?next=/jobs/${job.id}`} variant="primary" className="w-full" iconRight={<ArrowRight size={16} className="icon-nudge" />}>
          Sign in to apply
        </ButtonLink>
        <ButtonLink href={`/register?next=/jobs/${job.id}`} className="w-full">Create an account</ButtonLink>
      </div>
    );
  }

  if (user.role !== 'candidate') {
    const ownJob = user.companyId === job.companyId;
    return (
      <div className="card stack">
        <h3 style={{ fontSize: 17 }}>You’re signed in as a {ROLE_LABEL[user.role].toLowerCase()}</h3>
        <p className="muted small">Candidates apply from their own accounts. Sign in with a candidate account to try applying.</p>
        {ownJob && (
          <ButtonLink href={`/dashboard/pipeline?job=${job.id}`} variant="primary" icon={<Kanban size={16} />}>
            Open this job’s pipeline
          </ButtonLink>
        )}
      </div>
    );
  }

  if (existing) return <AppliedCard app={existing} />;
  if (job.status !== 'open') {
    return (
      <div className="card">
        <EmptyState icon={<Lock size={22} />} title="Applications closed">This position is no longer accepting applications.</EmptyState>
      </div>
    );
  }
  return <ApplyForm job={job} />;
}

function AppliedCard({ app }: { app: Application }) {
  return (
    <div className="card stack">
      <div className="row-between">
        <h3 style={{ fontSize: 17 }}>You’ve applied</h3>
        <StageBadge stage={app.stage} />
      </div>
      <p className="muted small">Submitted {timeAgo(app.createdAt)}. We’ll email you whenever your application moves forward.</p>
      <StageTracker stage={app.stage} />
      <ButtonLink href="/dashboard/applications" iconRight={<ArrowRight size={16} className="icon-nudge" />}>Track in your dashboard</ButtonLink>
    </div>
  );
}

function ApplyForm({ job }: { job: Job }) {
  const toast = useToast();
  const button = useRef<HTMLButtonElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [cover, setCover] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const pick = (f: File | null) => {
    const problem = f && validateCv(f);
    setFileError(problem ?? '');
    setFile(problem ? null : f);
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!file) return setFileError('Please attach your CV.');
    setLoading(true);
    setError('');
    const body = new FormData();
    body.append('cv', file);
    body.append('coverLetter', cover);
    try {
      await api(`/jobs/${job.id}/applications`, { method: 'POST', body });
      const r = button.current?.getBoundingClientRect();
      confetti(r ? { x: r.left + r.width / 2, y: r.top } : undefined);
      toast.success('Application sent!', `We’ve emailed you a confirmation for ${job.title}.`);
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <motion.div className="card stack" style={{ textAlign: 'center', padding: 32 }} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        <motion.div className="success-check" initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', bounce: 0.5, duration: 0.8 }}>
          <Check size={30} strokeWidth={3} />
        </motion.div>
        <h3 style={{ fontSize: 20, marginTop: 8 }}>Application sent!</h3>
        <p className="muted small">{job.company?.name} will review your CV. You can follow every step from your dashboard.</p>
        <ButtonLink href="/dashboard/applications" variant="primary" iconRight={<ArrowRight size={16} className="icon-nudge" />}>View my applications</ButtonLink>
      </motion.div>
    );
  }

  return (
    <form className="card stack" onSubmit={submit} noValidate>
      <div>
        <h3 style={{ fontSize: 17 }}>Apply for this role</h3>
        <p className="muted small" style={{ marginTop: 4 }}>It only takes a minute.</p>
      </div>
      <Dropzone file={file} error={fileError} onFile={pick} />
      <div>
        <Textarea
          label="Cover letter (optional)"
          rows={5}
          maxLength={5000}
          placeholder={`Tell ${job.company?.name ?? 'the team'} why you’re a great fit…`}
          value={cover}
          onChange={(e) => setCover(e.target.value)}
        />
        <div className="counter">{cover.length}/5000</div>
      </div>
      {error && <Alert>{error}</Alert>}
      <Button ref={button} type="submit" variant="primary" size="lg" loading={loading} icon={<Send size={16} />} className="w-full">
        {loading ? 'Sending…' : 'Submit application'}
      </Button>
    </form>
  );
}

function JobSkeleton() {
  return (
    <div className="stack" style={{ gap: 28 }}>
      <div className="row" style={{ gap: 20 }}>
        <Skeleton width={76} height={76} radius={20} />
        <div className="stack-sm" style={{ flex: 1 }}>
          <Skeleton width="50%" height={34} />
          <Skeleton width="40%" height={26} />
        </div>
      </div>
      <div className="job-layout">
        <div className="card stack">
          {Array.from({ length: 7 }, (_, i) => <Skeleton key={i} width={`${90 - (i % 3) * 15}%`} />)}
        </div>
        <div className="card stack"><Skeleton height={150} /><Skeleton height={44} /></div>
      </div>
    </div>
  );
}
