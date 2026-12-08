import type { CompanyStatus, JobStatus, Stage } from './api';

/** Stage colors are validated for color-vision deficiency on the dark surface; always shown with the stage name. */
export const STAGE_META: Record<Stage, { label: string; color: string; description: string }> = {
  applied: { label: 'Applied', color: 'var(--st-applied)', description: 'New applications waiting for review' },
  screening: { label: 'Screening', color: 'var(--st-screening)', description: 'CV and profile under review' },
  interview: { label: 'Interview', color: 'var(--st-interview)', description: 'Talking with the team' },
  offer: { label: 'Offer', color: 'var(--st-offer)', description: 'An offer is on the table' },
  hired: { label: 'Hired', color: 'var(--st-hired)', description: 'Welcome aboard' },
  rejected: { label: 'Rejected', color: 'var(--st-rejected)', description: 'Not moving forward' },
};

/** The forward path through the pipeline (rejected is an exit, not a step). */
export const FUNNEL: Stage[] = ['applied', 'screening', 'interview', 'offer', 'hired'];

export const COMPANY_STATUS_META: Record<CompanyStatus, { label: string; color: string }> = {
  pending: { label: 'Pending review', color: 'var(--st-offer)' },
  approved: { label: 'Approved', color: 'var(--st-hired)' },
  rejected: { label: 'Rejected', color: 'var(--st-rejected)' },
};

export const JOB_STATUS_META: Record<JobStatus, { label: string; color: string }> = {
  open: { label: 'Open', color: 'var(--st-hired)' },
  closed: { label: 'Closed', color: 'var(--st-applied)' },
};
