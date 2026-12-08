'use client';

import { ArrowUpRight, CalendarDays, Search, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { nextInterview } from '@/components/dashboard/kanban';
import { RoleGate } from '@/components/dashboard/role-gate';
import { StageTracker } from '@/components/stage-tracker';
import { useToast } from '@/components/toast';
import { Avatar, ButtonLink, EASE, EmptyState, PageHeader, Skeleton, StageBadge } from '@/components/ui';
import { api, type Application } from '@/lib/api';
import { fmtDateTime, pluralize, timeAgo } from '@/lib/format';
import { STAGE_META } from '@/lib/stages';

export default function ApplicationsPage() {
  return (
    <RoleGate roles={['candidate']}>
      <Applications />
    </RoleGate>
  );
}

function Applications() {
  const toast = useToast();
  const [apps, setApps] = useState<Application[] | null>(null);
  useEffect(() => {
    api<Application[]>('/applications/mine').then(setApps, (e: Error) => toast.error('Could not load applications', e.message));
  }, [toast]);

  return (
    <>
      <PageHeader
        title="My applications"
        description={apps ? `${pluralize(apps.length, 'application')} · we email you at every step` : 'Follow every step of your applications'}
        actions={<ButtonLink href="/jobs" variant="primary" icon={<Search size={16} />}>Find more jobs</ButtonLink>}
      />
      {!apps ? (
        <div className="stack">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} height={150} radius={14} />)}</div>
      ) : !apps.length ? (
        <div className="card">
          <EmptyState icon={<Sparkles size={24} />} title="No applications yet" action={<ButtonLink href="/jobs" variant="primary">Browse open roles</ButtonLink>}>
            Find a role you love and apply with your CV — it takes a minute.
          </EmptyState>
        </div>
      ) : (
        <div className="stack">
          {apps.map((app, i) => {
            const upcoming = nextInterview(app);
            return (
              <motion.div key={app.id} className="card stack" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, ease: EASE }}>
                <div className="row" style={{ gap: 14 }}>
                  <Avatar name={app.job?.company?.name ?? '?'} size={44} square />
                  <div className="list-item-main">
                    <Link href={`/jobs/${app.jobId}`} className="list-item-title row" style={{ gap: 6, fontSize: 15.5 }}>
                      {app.job?.title} <ArrowUpRight size={15} className="faint" />
                    </Link>
                    <div className="list-item-sub">{app.job?.company?.name} · {app.job?.location} · applied {timeAgo(app.createdAt)}</div>
                  </div>
                  <StageBadge stage={app.stage} />
                </div>
                <StageTracker stage={app.stage} />
                <div className="row-between small">
                  <span className="muted">{STAGE_META[app.stage].description}</span>
                  {upcoming && (
                    <span className="kcard-interview"><CalendarDays size={13} /> Interview {fmtDateTime(upcoming.scheduledAt)}</span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </>
  );
}
