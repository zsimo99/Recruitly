'use client';

import { Bell, CalendarDays, CircleCheck, Container, FileText, Kanban, Mail, ShieldCheck, UploadCloud, Users, Video } from 'lucide-react';
import { motion } from 'motion/react';
import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import { Avatar, Badge, cls, EASE } from '../ui';
import { SectionHead } from './reveal';

function SpotlightCard({ className, children, delay = 0 }: { className?: string; children: ReactNode; delay?: number }) {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <motion.div
      className={cls('spot-card', className)}
      onPointerMove={onMove}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

const MINI_COLS = [
  { label: 'Applied', color: 'var(--st-applied)', cards: 3 },
  { label: 'Screening', color: 'var(--st-screening)', cards: 2 },
  { label: 'Interview', color: 'var(--st-interview)', cards: 2 },
  { label: 'Hired', color: 'var(--st-hired)', cards: 1 },
];
const DOT = ['#8b5cf6', '#ec4899', '#06b6d4', '#f59e0b', '#10b981'];

function PipelineVisual() {
  return (
    <div className="feature-visual" style={{ height: 210 }}>
      <div className="mini-board">
        {MINI_COLS.map((col, i) => (
          <div key={col.label} className="mini-col">
            <div className="mini-col-head">
              <span className="badge-dot" style={{ background: col.color, color: col.color }} /> <span className="truncate">{col.label}</span>
            </div>
            {Array.from({ length: i === 0 ? col.cards - 1 : col.cards }, (_, j) => (
              <div key={j} className="mini-card">
                <i style={{ background: DOT[(i + j) % DOT.length] }} />
                <b />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mini-card mini-mover">
        <i style={{ background: 'linear-gradient(135deg,#a78bfa,#22d3ee)' }} />
        <b />
      </div>
    </div>
  );
}

function UploadVisual() {
  return (
    <div className="feature-visual">
      <div className="upload-visual">
        <div className="upload-file">
          <div className="upload-file-row">
            <span className="upload-file-icon"><FileText size={17} /></span>
            <div>
              <strong>alex-morgan-cv.pdf</strong>
              <div className="small faint">PDF · 248 KB</div>
            </div>
            <CircleCheck className="upload-check" size={20} />
          </div>
          <div className="upload-progress"><span /></div>
        </div>
      </div>
    </div>
  );
}

function CalendarVisual() {
  const days = Array.from({ length: 21 }, (_, i) => i + 8);
  return (
    <div className="feature-visual">
      <div className="cal">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="dow">{d}</span>)}
        {days.map((d) => (
          <span key={d} className={d === 17 ? 'sel' : [9, 12, 15, 22, 24].includes(d) ? 'has' : undefined}>{d}</span>
        ))}
      </div>
      <div className="cal-pop">
        <Video size={14} style={{ color: 'var(--st-interview)' }} /> Thu 17 · 10:00 · Video call
      </div>
    </div>
  );
}

const MAILS = [
  ['Application received', 'Thanks for applying to Senior Frontend Engineer'],
  ['Interview scheduled', 'Thu, 10:00 · Video call with Nebula Labs'],
  ['Update on your application', 'You moved to the Offer stage 🎉'],
  ['Company approved', 'Nebula Labs can now post jobs'],
  ['New application', 'Maya Chen applied to Product Designer'],
];

function MailVisual() {
  return (
    <div className="feature-visual">
      <div className="mail-visual">
        <div className="mail-track">
          {[...MAILS, ...MAILS].map(([title, body], i) => (
            <div key={i} className="mail-item">
              <span className="mail-icon"><Mail size={14} /></span>
              <div className="truncate">
                <strong>{title}</strong>
                <small className="truncate">{body}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ApprovalVisual() {
  return (
    <div className="feature-visual">
      <ShieldCheck className="approve-shield" size={30} />
      <div className="approve-visual">
        <div className="approve-row">
          <Avatar name="Pixel Forge Studio" size={36} square />
          <div>
            <strong style={{ fontSize: 13.5 }}>Pixel Forge Studio</strong>
            <div className="small faint">Kenji Sato · registered today</div>
          </div>
          <div className="approve-badges">
            <Badge color="var(--st-offer)" className="b1">Pending</Badge>
            <Badge color="var(--st-hired)" className="b2">Approved</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

function RolesVisual() {
  const roles = [
    ['Platform Admin', 'Approves companies'],
    ['Nora Lindqvist', 'Company owner'],
    ['Daniel Okafor', 'Recruiter'],
    ['Alex Morgan', 'Candidate'],
  ];
  return (
    <div className="feature-visual feature-visual-roles">
      <div className="roles-visual">
        {roles.map(([name, role]) => (
          <div key={name} className="role-chip">
            <Avatar name={name} size={30} />
            <div className="truncate">
              {name}
              <small>{role}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const TERMINAL = [
  ['$', 'docker compose up'],
  ['✔', 'Container db         Healthy'],
  ['✔', 'Container mailpit    Started'],
  ['✔', 'Container backend    Started'],
  ['✔', 'Container frontend   Started'],
  ['➜', 'Ready on localhost:3000'],
];

function TerminalVisual() {
  return (
    <div className="feature-visual">
      <div className="term" aria-hidden>
        <div className="term-bar"><i /><i /><i /></div>
        {TERMINAL.map(([prompt, text], i) => (
          <div key={text} className="term-line" style={{ '--i': i } as CSSProperties}>
            <span>{prompt}</span> {text}
          </div>
        ))}
      </div>
    </div>
  );
}

const FEATURES = [
  { span: true, icon: Kanban, title: 'A pipeline you can feel', text: 'Drag candidates from Applied to Hired on a live board. Every move updates instantly and notifies the candidate.', visual: <PipelineVisual /> },
  { icon: UploadCloud, title: 'CV uploads, done right', text: 'Drag & drop PDF or Word CVs, validated and stored securely — download them in one click.', visual: <UploadVisual /> },
  { icon: CalendarDays, title: 'Interviews in two clicks', text: 'Pick a time and a place; the candidate moves to Interview and gets the details by email.', visual: <CalendarVisual /> },
  { icon: Bell, title: 'Everyone stays in the loop', text: 'Automatic emails for new applications, stage changes, interviews and company approvals.', visual: <MailVisual /> },
  { icon: ShieldCheck, title: 'Verified companies only', text: 'New companies wait for an admin’s approval before they can post jobs or see candidates.', visual: <ApprovalVisual /> },
  { span: true, icon: Users, title: 'Built for every role', text: 'Platform admins, company owners, recruiters and candidates each get a workspace tailored to them — with access enforced by the API.', visual: <RolesVisual /> },
  { icon: Container, title: 'Up in one command', text: 'Docker Compose starts Postgres, the NestJS API, the Next.js app and a mail catcher — sample data included.', visual: <TerminalVisual /> },
];

export function Features() {
  return (
    <section className="section" id="features">
      <div className="container">
        <SectionHead
          eyebrow="Features"
          title={<>Everything you need to hire. <span className="gradient-text">Nothing you don’t.</span></>}
          sub="From the first application to the signed offer — HireFlow keeps companies and candidates moving together."
        />
        <div className="bento">
          {FEATURES.map(({ span, icon: Icon, title, text, visual }, i) => (
            <SpotlightCard key={title} className={span ? 'span-2' : undefined} delay={(i % 3) * 0.08}>
              {visual}
              <h3 className="row" style={{ gap: 10 }}>
                <Icon size={19} style={{ color: 'var(--brand-text)' }} /> {title}
              </h3>
              <p>{text}</p>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
