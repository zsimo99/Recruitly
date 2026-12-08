'use client';

import { CalendarPlus, Download, Mail, MapPin, Video } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import { api, downloadCv, STAGES, type Application, type Interview, type Job, type Stage } from '@/lib/api';
import { fmtDateTime, timeAgo } from '@/lib/format';
import { STAGE_META } from '@/lib/stages';
import { Modal } from '../modal';
import { useToast } from '../toast';
import { Alert, Avatar, Button, Input, Select, StageBadge } from '../ui';

interface Props {
  app: Application | null;
  job?: Job;
  onClose(): void;
  onMove(app: Application, stage: Stage): void;
  onScheduled(app: Application, interview: Interview): void;
}

export function CandidateDrawer({ app, job, onClose, onMove, onScheduled }: Props) {
  // Keep showing the last candidate while the drawer animates out.
  const [shown, setShown] = useState(app);
  useEffect(() => {
    if (app) setShown(app);
  }, [app]);

  return (
    <Modal open={!!app} onClose={onClose} variant="drawer" title={shown?.candidate?.name ?? 'Candidate'} description={shown?.candidate?.email}>
      {shown && <DrawerBody app={shown} job={job} onMove={onMove} onScheduled={onScheduled} />}
    </Modal>
  );
}

function DrawerBody({ app, job, onMove, onScheduled }: { app: Application; job?: Job; onMove: Props['onMove']; onScheduled: Props['onScheduled'] }) {
  const toast = useToast();
  const [downloading, setDownloading] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const interviews = [...(app.interviews ?? [])].sort((a, b) => +new Date(a.scheduledAt) - +new Date(b.scheduledAt));

  return (
    <div>
      <div className="row" style={{ gap: 14, flexWrap: 'nowrap', paddingBottom: 20 }}>
        <Avatar name={app.candidate?.name ?? '?'} size={56} />
        <div style={{ minWidth: 0 }}>
          <StageBadge stage={app.stage} />
          <p className="small muted" style={{ marginTop: 8 }}>
            Applied {timeAgo(app.createdAt)}{job ? ` for ${job.title}` : ''}
          </p>
        </div>
      </div>
      <div className="row" style={{ paddingBottom: 20 }}>
        <Button
          variant="primary"
          size="sm"
          icon={<Download size={15} />}
          loading={downloading}
          onClick={async () => {
            setDownloading(true);
            try {
              await downloadCv(app);
            } catch (e) {
              toast.error('Could not download CV', (e as Error).message);
            } finally {
              setDownloading(false);
            }
          }}
        >
          Download CV
        </Button>
        {app.candidate?.email && (
          <a className="btn btn-secondary btn-sm" href={`mailto:${app.candidate.email}`}>
            <Mail size={15} /> <span>Email</span>
          </a>
        )}
      </div>

      <div className="drawer-section">
        <h3>Stage</h3>
        <div className="stage-picker" role="group" aria-label="Move to stage">
          {STAGES.map((s) => (
            <button key={s} type="button" className="stage-option" aria-pressed={app.stage === s} onClick={() => onMove(app, s)}>
              <span className="badge-dot" style={{ background: STAGE_META[s].color, color: STAGE_META[s].color }} />
              {STAGE_META[s].label}
            </button>
          ))}
        </div>
        <p className="hint">The candidate is emailed whenever their stage changes.</p>
      </div>

      <div className="drawer-section">
        <div className="row-between">
          <h3>Interviews</h3>
          {!scheduling && (
            <Button size="sm" variant="ghost" icon={<CalendarPlus size={15} />} onClick={() => setScheduling(true)}>Schedule</Button>
          )}
        </div>
        <AnimatePresence initial={false}>
          {scheduling && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
              <ScheduleForm
                app={app}
                onCancel={() => setScheduling(false)}
                onDone={(interview) => {
                  setScheduling(false);
                  onScheduled(app, interview);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {interviews.length ? (
          <div className="stack-sm">
            {interviews.map((i) => (
              <div key={i.id} className="file-pill">
                <span className="upload-file-icon" style={{ background: 'rgba(226,77,139,.12)', color: '#f9a8d4' }}>
                  {/video|call|meet|https?:/i.test(i.location) ? <Video size={16} /> : <MapPin size={16} />}
                </span>
                <div className="truncate">
                  <strong style={{ fontSize: 13.5 }}>{fmtDateTime(i.scheduledAt)}</strong>
                  <div className="small faint truncate">{i.durationMinutes} min{i.location ? ` · ${i.location}` : ''}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !scheduling && <p className="small faint">No interviews yet.</p>
        )}
      </div>

      <div className="drawer-section">
        <h3>Cover letter</h3>
        {app.coverLetter ? <div className="quote">{app.coverLetter}</div> : <p className="small faint">No cover letter was included.</p>}
      </div>
    </div>
  );
}

const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

function ScheduleForm({ app, onDone, onCancel }: { app: Application; onDone(i: Interview): void; onCancel(): void }) {
  const toast = useToast();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);
  const [when, setWhen] = useState(toLocalInput(tomorrow));
  const [duration, setDuration] = useState('60');
  const [location, setLocation] = useState('Video call');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (new Date(when) <= new Date()) return setError('Pick a time in the future.');
    setLoading(true);
    setError('');
    try {
      const interview = await api<Interview>(`/applications/${app.id}/interviews`, {
        method: 'POST',
        json: { scheduledAt: new Date(when).toISOString(), durationMinutes: Number(duration), location },
      });
      toast.success('Interview scheduled', `${app.candidate?.name} has been emailed the details.`);
      onDone(interview);
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <form className="card stack" style={{ padding: 16, marginBottom: 4 }} onSubmit={submit}>
      <Input label="Date & time" type="datetime-local" required min={toLocalInput(new Date())} value={when} onChange={(e) => setWhen(e.target.value)} />
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <Select label="Duration" value={duration} onChange={(e) => setDuration(e.target.value)} style={{ minWidth: 120 }}>
          {[30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} min</option>)}
        </Select>
        <Input label="Location" className="grow" style={{ minWidth: 0 }} placeholder="Video link or office address" value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>
      {error && <Alert>{error}</Alert>}
      <div className="modal-foot">
        <Button variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" size="sm" loading={loading} icon={<CalendarPlus size={15} />}>Schedule & notify</Button>
      </div>
    </form>
  );
}
