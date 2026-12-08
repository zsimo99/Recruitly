'use client';

import { ArrowRight, Briefcase, CalendarDays, Inbox, Kanban, PartyPopper, Plus, Users } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, type Application, type Interview, type Job, type User } from '@/lib/api';
import { firstName, fmtDateTime, timeAgo } from '@/lib/format';
import { greeting } from '@/lib/greeting';
import { useToast } from '../toast';
import { Avatar, ButtonLink, EASE, EmptyState, PageHeader, Skeleton, StageBadge } from '../ui';
import { InterviewItem } from './interview-item';
import { StageChart } from './stage-chart';
import { StatCard } from './stat-card';

interface Data { jobs: Job[]; apps: Application[]; interviews: Interview[] }

export function StaffOverview({ user }: { user: User }) {
  const toast = useToast();
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    Promise.all([api<Job[]>('/jobs/company'), api<Application[]>('/applications'), api<Interview[]>('/interviews')]).then(
      ([jobs, apps, interviews]) => setData({ jobs, apps, interviews }),
      (e: Error) => toast.error('Could not load your dashboard', e.message),
    );
  }, [toast]);

  return (
    <>
      <PageHeader
        title={<>{greeting()}, {firstName(user.name)} 👋</>}
        description={`Here’s what’s happening at ${user.company?.name} today.`}
        actions={
          <>
            <ButtonLink href="/dashboard/pipeline" icon={<Kanban size={16} />}>Open pipeline</ButtonLink>
            <ButtonLink href="/dashboard/jobs?new=1" variant="primary" icon={<Plus size={16} />}>Post a job</ButtonLink>
          </>
        }
      />
      {!data ? (
        <OverviewSkeleton />
      ) : (
        <>
          <div className="stats">
            <StatCard index={0} label="Open jobs" value={data.jobs.filter((j) => j.status === 'open').length} icon={<Briefcase size={16} />} hint={`${data.jobs.length} listings in total`} />
            <StatCard index={1} label="Active candidates" value={data.apps.filter((a) => a.stage !== 'hired' && a.stage !== 'rejected').length} icon={<Users size={16} />} hint={`${data.apps.length} applications received`} />
            <StatCard index={2} label="Upcoming interviews" value={data.interviews.length} icon={<CalendarDays size={16} />} hint={data.interviews[0] ? `Next: ${fmtDateTime(data.interviews[0].scheduledAt)}` : 'Nothing scheduled yet'} />
            <StatCard index={3} label="Hired" value={data.apps.filter((a) => a.stage === 'hired').length} icon={<PartyPopper size={16} />} hint="Candidates who joined" />
          </div>

          <div className="grid-2" style={{ marginTop: 16 }}>
            <StageChart apps={data.apps} />
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Upcoming interviews</h2>
                  <p className="card-subtitle">The next conversations on your calendar</p>
                </div>
                <Link href="/dashboard/interviews" className="link small">View all</Link>
              </div>
              {data.interviews.length ? (
                <div className="list">
                  {data.interviews.slice(0, 4).map((i) => <InterviewItem key={i.id} interview={i} viewer="staff" />)}
                </div>
              ) : (
                <EmptyState icon={<CalendarDays size={22} />} title="No interviews yet">Schedule one from a candidate’s card in the pipeline.</EmptyState>
              )}
            </section>
          </div>

          <section className="card" style={{ marginTop: 16 }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent applicants</h2>
                <p className="card-subtitle">The latest people who applied to your jobs</p>
              </div>
              <Link href="/dashboard/pipeline" className="link small">Open pipeline</Link>
            </div>
            {data.apps.length ? (
              <div className="list">
                {data.apps.slice(0, 6).map((app, i) => (
                  <motion.div key={app.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.05, ease: EASE }}>
                    <Link href={`/dashboard/pipeline?job=${app.jobId}`} className="list-item" style={{ display: 'flex' }}>
                      <Avatar name={app.candidate?.name ?? '?'} size={36} />
                      <div className="list-item-main">
                        <div className="list-item-title truncate">{app.candidate?.name}</div>
                        <div className="list-item-sub truncate">{app.job?.title} · applied {timeAgo(app.createdAt)}</div>
                      </div>
                      <StageBadge stage={app.stage} />
                      <ArrowRight size={16} className="faint" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <EmptyState icon={<Inbox size={22} />} title="No applicants yet" action={<ButtonLink href="/dashboard/jobs?new=1" variant="primary" icon={<Plus size={16} />}>Post a job</ButtonLink>}>
                Publish a job and candidates will show up here as soon as they apply.
              </EmptyState>
            )}
          </section>
        </>
      )}
    </>
  );
}

export function OverviewSkeleton() {
  return (
    <div className="stack">
      <div className="stats">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} height={112} radius={14} />)}</div>
      <div className="grid-2">
        <Skeleton height={300} radius={14} />
        <Skeleton height={300} radius={14} />
      </div>
    </div>
  );
}
