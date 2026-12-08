'use client';

import { Briefcase, MousePointerClick, Plus, Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { CandidateDrawer } from '@/components/dashboard/candidate-drawer';
import { Board, BoardSkeleton } from '@/components/dashboard/kanban';
import { RoleGate } from '@/components/dashboard/role-gate';
import { Modal } from '@/components/modal';
import { useToast } from '@/components/toast';
import { Button, ButtonLink, EmptyState, Input, PageHeader, Select } from '@/components/ui';
import { api, type Application, type Interview, type Job, type Stage } from '@/lib/api';
import { confetti } from '@/lib/confetti';
import { STAGE_META } from '@/lib/stages';

export default function PipelinePage() {
  return (
    <RoleGate roles={['company', 'recruiter']}>
      <Suspense fallback={<BoardSkeleton />}>
        <Pipeline />
      </Suspense>
    </RoleGate>
  );
}

function Pipeline() {
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [apps, setApps] = useState<Application[] | null>(null);
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmReject, setConfirmReject] = useState<Application | null>(null);

  useEffect(() => {
    api<Job[]>('/jobs/company').then(setJobs, (e: Error) => toast.error('Could not load jobs', e.message));
  }, [toast]);

  const jobId = params.get('job') ?? (jobs?.find((j) => j.status === 'open') ?? jobs?.[0])?.id ?? null;
  const job = jobs?.find((j) => j.id === jobId);

  useEffect(() => {
    if (!jobId) return;
    setApps(null);
    api<Application[]>(`/jobs/${jobId}/applications`).then(setApps, (e: Error) => toast.error('Could not load candidates', e.message));
  }, [jobId, toast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps?.filter((a) => !q || `${a.candidate?.name} ${a.candidate?.email}`.toLowerCase().includes(q)) ?? null;
  }, [apps, query]);

  const update = (id: string, fn: (a: Application) => Application) => setApps((as) => as?.map((a) => (a.id === id ? fn(a) : a)) ?? null);

  async function move(app: Application, stage: Stage, confirmed = false) {
    if (stage === app.stage) return;
    if (stage === 'rejected' && !confirmed) return setConfirmReject(app);
    const previous = app.stage;
    update(app.id, (a) => ({ ...a, stage }));
    try {
      await api(`/applications/${app.id}/stage`, { method: 'PATCH', json: { stage } });
      if (stage === 'hired') {
        confetti();
        toast.success(`${app.candidate?.name} is hired! 🎉`, 'We’ve emailed them the good news.');
      } else {
        toast.success(`Moved to ${STAGE_META[stage].label}`, `${app.candidate?.name} has been notified by email.`);
      }
    } catch (e) {
      update(app.id, (a) => ({ ...a, stage: previous }));
      toast.error('Could not move candidate', (e as Error).message);
    }
  }

  function onScheduled(app: Application, interview: Interview) {
    update(app.id, (a) => ({
      ...a,
      interviews: [...(a.interviews ?? []), interview],
      stage: a.stage === 'applied' || a.stage === 'screening' ? 'interview' : a.stage,
    }));
  }

  if (jobs && !jobs.length) {
    return (
      <>
        <PageHeader title="Pipeline" description="Move candidates through your hiring stages." />
        <div className="card">
          <EmptyState icon={<Briefcase size={24} />} title="Post your first job" action={<ButtonLink href="/dashboard/jobs?new=1" variant="primary" icon={<Plus size={16} />}>Post a job</ButtonLink>}>
            Your pipeline fills up as soon as candidates apply to one of your jobs.
          </EmptyState>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Pipeline"
        description={job ? `${job.title} · ${job.location} · ${apps?.length ?? '…'} candidates` : 'Move candidates through your hiring stages.'}
      />
      <div className="toolbar">
        <Select label="Job" hideLabel value={jobId ?? ''} onChange={(e) => router.replace(`/dashboard/pipeline?job=${e.target.value}`)} disabled={!jobs}>
          {jobs?.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}{j.status === 'closed' ? ' (closed)' : ''} · {j.applicationCount ?? 0}
            </option>
          ))}
        </Select>
        <Input label="Search candidates" hideLabel type="search" icon={<Search size={16} />} placeholder="Search candidates" value={query} onChange={(e) => setQuery(e.target.value)} />
        <span className="row small faint hide-sm" style={{ gap: 6, marginLeft: 'auto' }}>
          <MousePointerClick size={15} /> Drag cards between stages, or click one for details
        </span>
      </div>
      {!filtered ? <BoardSkeleton /> : <Board apps={filtered} onMove={(a, s) => move(a, s)} onOpen={(a) => setOpenId(a.id)} />}

      <CandidateDrawer app={apps?.find((a) => a.id === openId) ?? null} job={job} onClose={() => setOpenId(null)} onMove={(a, s) => move(a, s)} onScheduled={onScheduled} />

      <Modal
        open={!!confirmReject}
        onClose={() => setConfirmReject(null)}
        title={`Reject ${confirmReject?.candidate?.name ?? 'candidate'}?`}
        description="They’ll be emailed that their application isn’t moving forward. You can still move them back later."
      >
        <div className="modal-foot">
          <Button variant="ghost" onClick={() => setConfirmReject(null)}>Cancel</Button>
          <Button
            variant="danger"
            onClick={() => {
              const app = confirmReject!;
              setConfirmReject(null);
              move(app, 'rejected', true);
            }}
          >
            Reject candidate
          </Button>
        </div>
      </Modal>
    </>
  );
}
