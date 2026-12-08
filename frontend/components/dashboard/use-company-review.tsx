'use client';

import { useState } from 'react';
import { api, type Company, type CompanyStatus } from '@/lib/api';
import { Modal } from '../modal';
import { useToast } from '../toast';
import { Button } from '../ui';

type Decision = Exclude<CompanyStatus, 'pending'>;

/** Approve right away; ask for confirmation before rejecting. Returns the handler and the confirm dialog. */
export function useCompanyReview(onChanged: (c: Company) => void) {
  const toast = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Company | null>(null);

  async function apply(company: Company, status: Decision) {
    setBusyId(company.id);
    try {
      const updated = await api<Company>(`/admin/companies/${company.id}`, { method: 'PATCH', json: { status } });
      onChanged({ ...company, status: updated.status });
      if (status === 'approved') toast.success(`${company.name} approved`, 'The owner has been notified by email.');
      else toast.info(`${company.name} rejected`, 'The owner has been notified by email.');
    } catch (err) {
      toast.error('Could not update company', (err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  const review = (company: Company, status: Decision) => (status === 'rejected' ? setConfirm(company) : apply(company, status));

  const dialog = (
    <Modal
      open={!!confirm}
      onClose={() => setConfirm(null)}
      title={`Reject ${confirm?.name ?? 'company'}?`}
      description="The owner will be notified by email. The company won’t be able to post jobs or see candidates, and its listings disappear from the job board."
    >
      <div className="modal-foot">
        <Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button>
        <Button
          variant="danger"
          onClick={() => {
            const c = confirm!;
            setConfirm(null);
            apply(c, 'rejected');
          }}
        >
          Reject company
        </Button>
      </div>
    </Modal>
  );

  return { review, busyId, dialog };
}
