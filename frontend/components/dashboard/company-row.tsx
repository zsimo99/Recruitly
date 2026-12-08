'use client';

import { Check, RotateCcw, X } from 'lucide-react';
import type { Company, CompanyStatus } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import { Avatar, Button, CompanyStatusBadge } from '../ui';

export function CompanyRow({ company, busy, onReview }: { company: Company; busy?: boolean; onReview(c: Company, status: Exclude<CompanyStatus, 'pending'>): void }) {
  const owner = company.users?.find((u) => u.role === 'company');
  return (
    <div className="company-row">
      <Avatar name={company.name} size={42} square />
      <div className="list-item-main">
        <div className="row" style={{ gap: 10 }}>
          <span className="list-item-title">{company.name}</span>
          <CompanyStatusBadge status={company.status} />
        </div>
        <div className="list-item-sub truncate">
          {owner ? `${owner.name} · ${owner.email}` : 'No owner'} · registered {timeAgo(company.createdAt)}
        </div>
      </div>
      <div className="row" style={{ gap: 8 }}>
        {company.status === 'pending' && (
          <>
            <Button size="sm" variant="ghost" icon={<X size={15} />} disabled={busy} onClick={() => onReview(company, 'rejected')}>Reject</Button>
            <Button size="sm" variant="success" icon={<Check size={15} />} loading={busy} onClick={() => onReview(company, 'approved')}>Approve</Button>
          </>
        )}
        {company.status === 'approved' && (
          <Button size="sm" variant="ghost" icon={<X size={15} />} loading={busy} onClick={() => onReview(company, 'rejected')}>Revoke</Button>
        )}
        {company.status === 'rejected' && (
          <Button size="sm" icon={<RotateCcw size={15} />} loading={busy} onClick={() => onReview(company, 'approved')}>Approve</Button>
        )}
      </div>
    </div>
  );
}
