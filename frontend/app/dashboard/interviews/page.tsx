'use client';

import { CalendarDays } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { InterviewItem } from '@/components/dashboard/interview-item';
import { RoleGate } from '@/components/dashboard/role-gate';
import { useToast } from '@/components/toast';
import { ButtonLink, EASE, EmptyState, PageHeader, Skeleton } from '@/components/ui';
import { api, type Interview } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { dayLabel, pluralize } from '@/lib/format';

export default function InterviewsPage() {
  return (
    <RoleGate roles={['company', 'recruiter', 'candidate']}>
      <Agenda />
    </RoleGate>
  );
}

function Agenda() {
  const { user } = useAuth();
  const toast = useToast();
  const [interviews, setInterviews] = useState<Interview[] | null>(null);
  const viewer = user?.role === 'candidate' ? 'candidate' : 'staff';

  useEffect(() => {
    api<Interview[]>('/interviews').then(setInterviews, (e: Error) => toast.error('Could not load interviews', e.message));
  }, [toast]);

  const days = new Map<string, Interview[]>();
  for (const i of interviews ?? []) {
    const label = dayLabel(i.scheduledAt);
    days.set(label, [...(days.get(label) ?? []), i]);
  }

  return (
    <>
      <PageHeader
        title="Interviews"
        description={interviews ? `${pluralize(interviews.length, 'upcoming interview')}` : 'Your upcoming interviews'}
      />
      {!interviews ? (
        <div className="card stack">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} height={52} radius={12} />)}</div>
      ) : !interviews.length ? (
        <div className="card">
          <EmptyState
            icon={<CalendarDays size={24} />}
            title="Nothing scheduled"
            action={viewer === 'staff' ? <ButtonLink href="/dashboard/pipeline">Go to pipeline</ButtonLink> : <ButtonLink href="/jobs">Browse jobs</ButtonLink>}
          >
            {viewer === 'staff' ? 'Open a candidate in the pipeline to schedule an interview.' : 'When a company invites you to an interview, it appears here.'}
          </EmptyState>
        </div>
      ) : (
        [...days.entries()].map(([label, items], d) => (
          <motion.section key={label} className="agenda-day" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: d * 0.08, ease: EASE }}>
            <span className="eyebrow">{label}</span>
            <div className="card">
              <div className="list">{items.map((i) => <InterviewItem key={i.id} interview={i} viewer={viewer} />)}</div>
            </div>
          </motion.section>
        ))
      )}
    </>
  );
}
