'use client';

import { ArrowRight, Briefcase, CalendarCheck, CalendarDays, Kanban, LayoutDashboard, PartyPopper, Send, UserPlus, Users } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Avatar } from '../ui';

const COLUMNS = [
  { label: 'Applied', color: 'var(--st-applied)' },
  { label: 'Screening', color: 'var(--st-screening)' },
  { label: 'Interview', color: 'var(--st-interview)' },
  { label: 'Offer', color: 'var(--st-offer)' },
  { label: 'Hired', color: 'var(--st-hired)' },
];

const POOL: [string, string][] = [
  ['Maya Chen', 'Frontend · 6 yrs'], ['Jonas Weber', 'Full-stack · 4 yrs'], ['Aisha Khan', 'Frontend · 8 yrs'],
  ['Leo Martins', 'React · 3 yrs'], ['Sofia Rossi', 'UI engineer · 5 yrs'], ['Ethan Brooks', 'Frontend · 7 yrs'],
  ['Priya Patel', 'TypeScript · 5 yrs'], ['Lucas Silva', 'Frontend · 4 yrs'], ['Chloe Dubois', 'Design eng. · 6 yrs'],
  ['Omar Haddad', 'Web platform · 9 yrs'],
];

interface Card { id: number; name: string; role: string; stage: number }
type NoteKind = 'new' | 'screening' | 'interview' | 'offer' | 'hired';
interface Note { id: number; kind: NoteKind; title: string; detail: string }

const NOTE_STYLE: Record<NoteKind, { icon: typeof UserPlus; color: string }> = {
  new: { icon: UserPlus, color: 'var(--brand-text)' },
  screening: { icon: ArrowRight, color: 'var(--st-screening)' },
  interview: { icon: CalendarCheck, color: 'var(--st-interview)' },
  offer: { icon: Send, color: 'var(--st-offer)' },
  hired: { icon: PartyPopper, color: 'var(--st-hired)' },
};

const INITIAL: Card[] = [0, 1, 2, 3, 4, 5].map((i) => ({ id: i, name: POOL[i]![0], role: POOL[i]![1], stage: [0, 1, 2, 0, 3, 1][i]! }));

interface State { cards: Card[]; nextId: number; tick: number; note: Note | null }

/** One step of the scripted demo: hire, advance, or welcome a new applicant. */
function advance(s: State): State {
  const first = (n: string) => n.split(' ')[0];
  const hired = s.cards.find((c) => c.stage === 4);
  if (hired) {
    const [name, role] = POOL[s.nextId % POOL.length]!;
    return {
      cards: [...s.cards.filter((c) => c !== hired), { id: s.nextId, name, role, stage: 0 }],
      nextId: s.nextId + 1,
      tick: s.tick + 1,
      note: { id: s.tick, kind: 'new', title: 'New application', detail: `${name} applied · Senior Frontend Engineer` },
    };
  }
  const count = (stage: number) => s.cards.filter((c) => c.stage === stage).length;
  const movable = s.cards.filter((c) => c.stage < 4 && count(c.stage + 1) < 3).sort((a, b) => b.stage - a.stage || a.id - b.id);
  if (!movable.length) return s;
  const pick = s.tick % 2 === 0 ? movable[0]! : movable[movable.length - 1]!;
  const stage = pick.stage + 1;
  const notes: Record<number, Omit<Note, 'id'>> = {
    1: { kind: 'screening', title: 'Moved to Screening', detail: `${pick.name} · CV looks great` },
    2: { kind: 'interview', title: 'Interview booked', detail: `${first(pick.name)} · Thu 10:00 · Video call` },
    3: { kind: 'offer', title: 'Offer sent', detail: `${pick.name} received an offer` },
    4: { kind: 'hired', title: 'Offer accepted 🎉', detail: `${pick.name} joins Nebula Labs` },
  };
  return {
    ...s,
    cards: s.cards.map((c) => (c.id === pick.id ? { ...c, stage } : c)),
    tick: s.tick + 1,
    note: { id: s.tick, ...notes[stage]! },
  };
}

export function PipelinePreview() {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { margin: '-10% 0px' });
  const [state, setState] = useState<State>({ cards: INITIAL, nextId: INITIAL.length, tick: 0, note: null });
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setState((s) => advance(s));
    }, 2300);
    return () => clearInterval(id);
  }, [inView]);

  useEffect(() => {
    const note = state.note;
    if (note) setNotes((ns) => [...ns.slice(-1), note]);
  }, [state.note]);

  // Tilt: flattens as you scroll, and follows the pointer slightly.
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start end', 'start 0.3'] });
  const rotateX = useSpring(useTransform(scrollYProgress, [0, 1], [24, 0]), { stiffness: 140, damping: 24 });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [0.9, 1]), { stiffness: 140, damping: 24 });
  const pointer = useMotionValue(0);
  const rotateY = useSpring(pointer, { stiffness: 120, damping: 20 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width - 0.5) * 6);
  };

  return (
    <div className="container">
      <motion.div
        ref={stageRef}
        className="preview-stage"
        onPointerMove={onMove}
        onPointerLeave={() => pointer.set(0)}
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="preview-glow" aria-hidden />
        <motion.div className="preview-window" style={{ rotateX, rotateY, scale, transformPerspective: 1800 }} aria-label="Animated preview of the HireFlow pipeline" role="img">
          <div className="preview-inner">
            <div className="preview-bar">
              <div className="preview-dots"><span /><span /><span /></div>
              <div className="preview-url">hireflow.app/dashboard/pipeline</div>
              <div style={{ width: 47 }} />
            </div>
            <div className="preview-body">
              <aside className="preview-side">
                {[
                  { icon: LayoutDashboard, label: 'Overview' },
                  { icon: Briefcase, label: 'Jobs' },
                  { icon: Kanban, label: 'Pipeline', active: true },
                  { icon: CalendarDays, label: 'Interviews' },
                  { icon: Users, label: 'Team' },
                ].map(({ icon: Icon, label, active }) => (
                  <div key={label} className={`preview-side-item${active ? ' active' : ''}`}>
                    <Icon size={15} /> {label}
                  </div>
                ))}
              </aside>
              <div className="preview-main">
                <div className="preview-head">
                  <div>
                    <h4>Senior Frontend Engineer</h4>
                    <div className="small faint">Nebula Labs · Remote (EU)</div>
                  </div>
                  <div className="row" style={{ gap: 10 }}>
                    <span className="badge"><span className="badge-dot" style={{ background: 'var(--success)', color: 'var(--success)' }} />Live</span>
                    <div className="avatar-stack">
                      {state.cards.slice(0, 4).map((c) => <Avatar key={c.id} name={c.name} size={26} />)}
                    </div>
                  </div>
                </div>
                <LayoutGroup>
                  <div className="preview-board">
                    {COLUMNS.map((col, i) => {
                      const cards = state.cards.filter((c) => c.stage === i).sort((a, b) => a.id - b.id);
                      return (
                        <div key={col.label} className="preview-col">
                          <div className="preview-col-head">
                            <span className="badge-dot" style={{ background: col.color, color: col.color }} />
                            {col.label}
                            <span className="count">{cards.length}</span>
                          </div>
                          <AnimatePresence mode="popLayout">
                            {cards.map((c) => (
                              <motion.div
                                key={c.id}
                                layoutId={`pv-${c.id}`}
                                className="preview-card"
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                                transition={{ type: 'spring', bounce: 0.2, duration: 0.7 }}
                                style={i === 4 ? { borderColor: 'rgba(0,168,136,.5)', boxShadow: '0 0 24px -6px rgba(0,168,136,.6)' } : undefined}
                              >
                                <div className="preview-card-top">
                                  <Avatar name={c.name} size={22} />
                                  <span className="preview-card-name truncate">{c.name}</span>
                                </div>
                                <div className="preview-card-role">{c.role}</div>
                                <div className="preview-card-tags">
                                  <span style={{ width: '38%' }} />
                                  <span style={{ width: '24%' }} />
                                </div>
                              </motion.div>
                            ))}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="preview-toasts" aria-hidden>
          <AnimatePresence mode="popLayout">
            {notes.map((n) => {
              const { icon: Icon, color } = NOTE_STYLE[n.kind];
              return (
                <motion.div
                  key={n.id}
                  layout
                  className="preview-toast"
                  initial={{ opacity: 0, x: 40, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 0.9 }}
                  transition={{ type: 'spring', bounce: 0.25, duration: 0.6 }}
                >
                  <span className="preview-toast-icon" style={{ color, background: `color-mix(in srgb, ${color} 16%, transparent)` }}>
                    <Icon size={16} />
                  </span>
                  <div className="truncate">
                    <strong>{n.title}</strong>
                    <small className="truncate">{n.detail}</small>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
