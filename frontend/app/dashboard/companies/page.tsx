'use client';

import { Building2, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { CompanyRow } from '@/components/dashboard/company-row';
import { RoleGate } from '@/components/dashboard/role-gate';
import { useCompanyReview } from '@/components/dashboard/use-company-review';
import { useToast } from '@/components/toast';
import { EmptyState, Input, PageHeader, Segmented, Skeleton } from '@/components/ui';
import { api, type Company, type CompanyStatus } from '@/lib/api';

type Filter = CompanyStatus | 'all';

export default function CompaniesPage() {
  return (
    <RoleGate roles={['admin']}>
      <Companies />
    </RoleGate>
  );
}

function Companies() {
  const toast = useToast();
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const [filter, setFilter] = useState<Filter>('pending');
  const [query, setQuery] = useState('');
  const { review, busyId, dialog } = useCompanyReview((c) => setCompanies((cs) => cs?.map((x) => (x.id === c.id ? c : x)) ?? null));

  useEffect(() => {
    api<Company[]>('/admin/companies').then(setCompanies, (e: Error) => toast.error('Could not load companies', e.message));
  }, [toast]);

  const count = (f: Filter) => (f === 'all' ? companies?.length ?? 0 : companies?.filter((c) => c.status === f).length ?? 0);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (companies ?? []).filter(
      (c) => (filter === 'all' || c.status === filter) && (!q || `${c.name} ${c.users?.map((u) => `${u.name} ${u.email}`).join(' ')}`.toLowerCase().includes(q)),
    );
  }, [companies, filter, query]);

  return (
    <>
      <PageHeader title="Companies" description="Approve companies before they can post jobs or see candidates." />
      <div className="toolbar">
        <Segmented
          id="company-filter"
          label="Status"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'pending', label: 'Pending', count: count('pending') },
            { value: 'approved', label: 'Approved', count: count('approved') },
            { value: 'rejected', label: 'Rejected', count: count('rejected') },
            { value: 'all', label: 'All', count: count('all') },
          ]}
        />
        <Input label="Search companies" hideLabel type="search" className="grow" icon={<Search size={16} />} placeholder="Search by company, owner or email" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {!companies ? (
          <div className="stack" style={{ padding: 20 }}>{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} height={52} radius={10} />)}</div>
        ) : shown.length ? (
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((c) => (
              <motion.div key={c.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 40, transition: { duration: 0.25 } }}>
                <CompanyRow company={c} busy={busyId === c.id} onReview={review} />
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <EmptyState icon={<Building2 size={24} />} title={filter === 'pending' ? 'No companies waiting' : 'No companies here'}>
            {filter === 'pending' ? 'New company sign-ups will appear here for review.' : 'Try another filter or search term.'}
          </EmptyState>
        )}
      </div>
      {dialog}
    </>
  );
}
