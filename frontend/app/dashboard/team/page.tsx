'use client';

import { KeyRound, Mail, UserPlus, UserRound } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import { RoleGate } from '@/components/dashboard/role-gate';
import { Modal } from '@/components/modal';
import { useToast } from '@/components/toast';
import { Alert, Avatar, Badge, Button, EASE, Input, PageHeader, Skeleton } from '@/components/ui';
import { api, type User } from '@/lib/api';
import { ROLE_LABEL } from '@/lib/auth';
import { fmtDate, pluralize } from '@/lib/format';

export default function TeamPage() {
  return (
    <RoleGate roles={['company']}>
      <Team />
    </RoleGate>
  );
}

function Team() {
  const toast = useToast();
  const [members, setMembers] = useState<User[] | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api<User[]>('/users').then(setMembers, (e: Error) => toast.error('Could not load your team', e.message));
  }, [toast]);

  return (
    <>
      <PageHeader
        title="Team"
        description={members ? `${pluralize(members.length, 'member')} in your company` : 'People who hire with you'}
        actions={<Button variant="primary" icon={<UserPlus size={16} />} onClick={() => setAdding(true)}>Add recruiter</Button>}
      />
      <div className="grid-cards">
        {!members
          ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} height={190} radius={14} />)
          : members.map((m, i) => (
              <motion.div key={m.id} className="card card-interactive member-card" initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: i * 0.06, ease: EASE }}>
                <Avatar name={m.name} size={56} />
                <strong style={{ marginTop: 8 }}>{m.name}</strong>
                <span className="small muted truncate" style={{ maxWidth: '100%' }}>{m.email}</span>
                <Badge color={m.role === 'company' ? 'var(--st-screening)' : 'var(--st-hired)'}>{ROLE_LABEL[m.role]}</Badge>
                {m.createdAt && <span className="small faint">Joined {fmtDate(m.createdAt)}</span>}
              </motion.div>
            ))}
      </div>
      <Modal open={adding} onClose={() => setAdding(false)} title="Add a recruiter" description="Recruiters can manage jobs, move candidates and schedule interviews.">
        <AddRecruiter
          onAdded={(u) => {
            setMembers((ms) => [...(ms ?? []), u]);
            setAdding(false);
            toast.success(`${u.name} joined your team`, 'Share the temporary password with them so they can sign in.');
          }}
          onCancel={() => setAdding(false)}
        />
      </Modal>
    </>
  );
}

function AddRecruiter({ onAdded, onCancel }: { onAdded(u: User): void; onCancel(): void }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      onAdded(await api<User>('/users', { method: 'POST', json: form }));
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <Input label="Name" required icon={<UserRound size={16} />} placeholder="Daniel Okafor" value={form.name} onChange={set('name')} autoFocus />
      <Input label="Email" type="email" required icon={<Mail size={16} />} placeholder="daniel@company.com" value={form.email} onChange={set('email')} />
      <Input label="Temporary password" required minLength={8} icon={<KeyRound size={16} />} placeholder="At least 8 characters" hint="They can sign in with this right away." value={form.password} onChange={set('password')} />
      {error && <Alert>{error}</Alert>}
      <div className="modal-foot">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" loading={loading} icon={<UserPlus size={16} />}>Add recruiter</Button>
      </div>
    </form>
  );
}
