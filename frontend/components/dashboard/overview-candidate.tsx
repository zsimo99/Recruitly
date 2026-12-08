'use client';

import { ArrowRight, CalendarDays, FileText, Search, Sparkles, TrendingUp, Trophy } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, type Application, type Interview, type User } from '@/lib/api';
import { firstName, fmtDateTime, timeAgo } from '@/lib/format';
import { greeting } from '@/lib/greeting';
import { StageTracker } from '../stage-tracker';
import { useToast } from '../toast';
import { Avatar, ButtonLink, EmptyState, PageHeader, StageBadge } from '../ui';
import { InterviewItem } from './interview-item';
import { OverviewSkeleton } from './overview-staff';
import { StatCard } from './stat-card';

export function CandidateOverview({ user }: { user: User }) {
  const toast = useToast();
  const [data, setData] = useState<{ apps: Application[]; interviews: Interview[] } | null>(null);

  useEffect(() => {
    Promise.all([api<Application[]>('/applications/mine'), api<Interview[]>('/interviews')]).then(
      ([apps, interviews]) => setData({ apps, interviews }),
      (e: Error) => toast.error('Could not load your dashboard', e.message),
    );
  }, [toast]);

  return (
    <>
      <PageHeader
        title={<>{greeting()}, {firstName(user.name)} 👋</>}
        description="Track your applications and upcoming interviews in one place."
        actions={<ButtonLink href="/jobs" variant="primary" icon={<Search size={16} />}>Browse jobs</ButtonLink>}
      />
      {!data ? (
        <OverviewSkeleton />
      ) : (
        <>
          <div className="stats">
            <StatCard index={0} label="Applications" value={data.apps.length} icon={<FileText size={16} />} hint="Jobs you’ve applied to" />
            <StatCard index={1} label="In progress" value={data.apps.filter((a) => a.stage !== 'hired' && a.stage !== 'rejected').length} icon={<TrendingUp size={16} />} hint="Still moving forward" />
            <StatCard index={2} label="Upcoming interviews" value={data.interviews.length} icon={<CalendarDays size={16} />} hint={data.interviews[0] ? `Next: ${fmtDateTime(data.interviews[0].scheduledAt)}` : 'None scheduled yet'} />
            <StatCard index={3} label="Offers" value={data.apps.filter((a) => a.stage === 'offer' || a.stage === 'hired').length} icon={<Trophy size={16} />} hint="Offers and hires" />
          </div>

          <div className="grid-2" style={{ marginTop: 16 }}>
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Your applications</h2>
                  <p className="card-subtitle">Every stage, at a glance</p>
                </div>
                <Link href="/dashboard/applications" className="link small">View all</Link>
              </div>
              {data.apps.length ? (
                <div className="list">
                  {data.apps.slice(0, 4).map((app) => (
                    <div key={app.id} className="list-item" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 }}>
                      <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
                        <Avatar name={app.job?.company?.name ?? '?'} size={36} square />
                        <div className="list-item-main">
                          <Link href={`/jobs/${app.jobId}`} className="list-item-title truncate" style={{ display: 'block' }}>{app.job?.title}</Link>
                          <div className="list-item-sub truncate">{app.job?.company?.name} · applied {timeAgo(app.createdAt)}</div>
                        </div>
                        <StageBadge stage={app.stage} />
                      </div>
                      <StageTracker stage={app.stage} />
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<Sparkles size={22} />} title="Your journey starts here" action={<ButtonLink href="/jobs" variant="primary" iconRight={<ArrowRight size={16} />}>Find a job</ButtonLink>}>
                  Apply to a job and you’ll be able to follow every step right here.
                </EmptyState>
              )}
            </section>
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Upcoming interviews</h2>
                  <p className="card-subtitle">We’ll also email you the details</p>
                </div>
              </div>
              {data.interviews.length ? (
                <div className="list">{data.interviews.map((i) => <InterviewItem key={i.id} interview={i} viewer="candidate" />)}</div>
              ) : (
                <EmptyState icon={<CalendarDays size={22} />} title="No interviews yet">When a company schedules an interview, it will show up here.</EmptyState>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
