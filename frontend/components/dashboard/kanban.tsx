'use client';

import { CalendarDays, Clock, FileText, MessageSquareText } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import { useState } from 'react';
import { STAGES, type Application, type Stage } from '@/lib/api';
import { shortDateTime, timeAgo } from '@/lib/format';
import { STAGE_META } from '@/lib/stages';
import { Avatar, cls } from '../ui';

export const nextInterview = (app: Application) =>
  app.interviews?.filter((i) => new Date(i.scheduledAt) > new Date()).sort((a, b) => +new Date(a.scheduledAt) - +new Date(b.scheduledAt))[0];

/** Drag-and-drop board: drop a card on a column to move it; click (or Enter) opens the details panel. */
export function Board({ apps, onMove, onOpen }: { apps: Application[]; onMove(app: Application, stage: Stage): void; onOpen(app: Application): void }) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);

  return (
    <LayoutGroup>
      <div className="kanban">
        {STAGES.map((stage) => {
          const items = apps.filter((a) => a.stage === stage);
          return (
            <section
              key={stage}
              className={cls('kcol', over === stage && 'over')}
              aria-label={`${STAGE_META[stage].label}: ${items.length} candidates`}
              onDragOver={(e) => {
                if (!dragId) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (over !== stage) setOver(stage);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((o) => (o === stage ? null : o));
              }}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData('text/plain') || dragId;
                setOver(null);
                setDragId(null);
                const app = apps.find((a) => a.id === id);
                if (app) onMove(app, stage);
              }}
            >
              <header className="kcol-head">
                <span className="dot" style={{ background: STAGE_META[stage].color }} />
                {STAGE_META[stage].label}
                <span className="kcol-count">{items.length}</span>
              </header>
              <div className="kcol-body">
                {items.map((app) => {
                  const upcoming = nextInterview(app);
                  return (
                    <motion.div key={app.id} layoutId={`app-${app.id}`} layout transition={{ type: 'spring', bounce: 0.2, duration: 0.55 }}>
                      <article
                        className={cls('kcard', dragId === app.id && 'dragging')}
                        draggable
                        tabIndex={0}
                        role="button"
                        aria-label={`${app.candidate?.name}, ${STAGE_META[stage].label}. Open details`}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', app.id);
                          e.dataTransfer.effectAllowed = 'move';
                          setDragId(app.id);
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setOver(null);
                        }}
                        onClick={() => onOpen(app)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onOpen(app);
                          }
                        }}
                      >
                        <div className="kcard-top">
                          <Avatar name={app.candidate?.name ?? '?'} size={28} />
                          <div className="truncate" style={{ flex: 1 }}>
                            <div className="kcard-name truncate">{app.candidate?.name}</div>
                            <div className="small faint truncate">{app.candidate?.email}</div>
                          </div>
                        </div>
                        <div className="kcard-meta">
                          <span><Clock size={12} /> {timeAgo(app.createdAt)}</span>
                          <span className="kcard-files">
                            <FileText size={13} aria-label="CV attached" />
                            {app.coverLetter && <MessageSquareText size={13} aria-label="Cover letter included" />}
                          </span>
                        </div>
                        {upcoming && (
                          <span className="kcard-interview">
                            <CalendarDays size={12} /> {shortDateTime(upcoming.scheduledAt)}
                          </span>
                        )}
                      </article>
                    </motion.div>
                  );
                })}
                {!items.length && <div className="kcol-empty">{over === stage ? 'Drop here' : 'No candidates'}</div>}
              </div>
            </section>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

export function BoardSkeleton() {
  return (
    <div className="kanban" aria-hidden>
      {STAGES.map((s, i) => (
        <div key={s} className="kcol">
          <div className="kcol-head"><span className="skeleton" style={{ width: 90, height: 14 }} /></div>
          <div className="kcol-body">
            {Array.from({ length: (i % 3) + 1 }, (_, j) => <span key={j} className="skeleton" style={{ height: 92, borderRadius: 12 }} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
