'use client';

import { Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Role } from '@/lib/api';
import { ROLE_LABEL, useAuth } from '@/lib/auth';
import { ButtonLink, EmptyState } from '../ui';
import { isLocked } from './app-shell';
import { CompanyPending } from './company-pending';

/** Renders children only for the given roles (and only once a company is approved). */
export function RoleGate({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return (
      <div className="card">
        <EmptyState icon={<Lock size={24} />} title="Not available for your account" action={<ButtonLink href="/dashboard">Go to overview</ButtonLink>}>
          This page is for {roles.map((r) => ROLE_LABEL[r].toLowerCase()).join(' and ')} accounts.
        </EmptyState>
      </div>
    );
  }
  if (isLocked(user)) return <CompanyPending user={user} />;
  return <>{children}</>;
}
