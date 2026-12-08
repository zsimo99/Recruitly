'use client';

import { ArrowRight, Building2, CircleCheck, Hourglass, ShieldCheck, ShieldX } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { api, type Company, type User } from '@/lib/api';
import { firstName } from '@/lib/format';
import { greeting } from '@/lib/greeting';
import { useToast } from '../toast';
import { ButtonLink, EmptyState, PageHeader } from '../ui';
import { CompanyRow } from './company-row';
import { OverviewSkeleton } from './overview-staff';
import { StatCard } from './stat-card';
import { useCompanyReview } from './use-company-review';

export function AdminOverview({ user }: { user: User }) {
  const toast = useToast();
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const { review, busyId, dialog } = useCompanyReview((c) => setCompanies((cs) => cs?.map((x) => (x.id === c.id ? c : x)) ?? null));

  useEffect(() => {
    api<Company[]>('/admin/companies').then(setCompanies, (e: Error) => toast.error('Could not load companies', e.message));
  }, [toast]);

  const count = (s: Company['status']) => companies?.filter((c) => c.status === s).length ?? 0;
  const pending = companies?.filter((c) => c.status === 'pending') ?? [];

  return (
    <>
      <PageHeader
        title={<>{greeting()}, {firstName(user.name)} 👋</>}
        description="Keep HireFlow trustworthy — review the companies waiting to join."
        actions={<ButtonLink href="/dashboard/companies" icon={<Building2 size={16} />}>All companies</ButtonLink>}
      />
      {!companies ? (
        <OverviewSkeleton />
      ) : (
        <>
          <div className="stats">
            <StatCard index={0} label="Awaiting review" value={count('pending')} icon={<Hourglass size={16} />} hint="Companies to approve or reject" />
            <StatCard index={1} label="Approved" value={count('approved')} icon={<ShieldCheck size={16} />} hint="Can post jobs" />
            <StatCard index={2} label="Rejected" value={count('rejected')} icon={<ShieldX size={16} />} hint="Blocked from posting" />
            <StatCard index={3} label="Total companies" value={companies.length} icon={<Building2 size={16} />} hint="Registered on HireFlow" />
          </div>
          <section className="card" style={{ marginTop: 16, padding: 0 }}>
            <div className="card-header" style={{ padding: '20px 20px 0' }}>
              <div>
                <h2 className="card-title">Waiting for review</h2>
                <p className="card-subtitle">Approve a company to let it post jobs and see candidates</p>
              </div>
              <ButtonLink href="/dashboard/companies" variant="ghost" size="sm" iconRight={<ArrowRight size={15} />}>Manage all</ButtonLink>
            </div>
            {pending.length ? (
              <AnimatePresence initial={false}>
                {pending.map((c) => (
                  <motion.div key={c.id} layout exit={{ opacity: 0, x: 40, transition: { duration: 0.25 } }}>
                    <CompanyRow company={c} busy={busyId === c.id} onReview={review} />
                  </motion.div>
                ))}
              </AnimatePresence>
            ) : (
              <EmptyState icon={<CircleCheck size={24} />} title="You’re all caught up">No companies are waiting for review right now.</EmptyState>
            )}
          </section>
        </>
      )}
      {dialog}
    </>
  );
}
