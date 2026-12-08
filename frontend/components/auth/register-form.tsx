'use client';

import { ArrowRight, Building2, Check, Mail, Search, UserRound } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, safeNext, type User } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { firstName } from '@/lib/format';
import { useToast } from '../toast';
import { Alert, Button, EASE, Input } from '../ui';
import { PasswordInput } from './password-input';

type AccountType = 'user' | 'company';

const TYPES: { value: AccountType; icon: typeof Search; title: string; text: string }[] = [
  { value: 'user', icon: Search, title: 'User', text: 'I’m looking for my next job' },
  { value: 'company', icon: Building2, title: 'Company', text: 'I’m hiring for my company' },
];

export function RegisterForm() {
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const router = useRouter();
  const toast = useToast();
  const { signIn } = useAuth();
  const [type, setType] = useState<AccountType>(params.get('type') === 'company' ? 'company' : 'user');
  const [form, setForm] = useState({ companyName: '', name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (form.password.length < 8) return setError('Your password needs at least 8 characters.');
    setLoading(true);
    setError('');
    try {
      const { companyName, ...person } = form;
      const res = await api<{ token: string; user: User }>(type === 'company' ? '/auth/register-company' : '/auth/register', {
        method: 'POST',
        json: type === 'company' ? { ...person, companyName } : person,
      });
      signIn(res.token, res.user);
      if (type === 'company') {
        toast.success('Company registered!', 'An administrator will review it shortly.');
        router.push('/dashboard');
      } else {
        toast.success(`Welcome to HireFlow, ${firstName(res.user.name)}!`);
        router.push(next ?? '/jobs');
      }
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
      <h1>Create your account</h1>
      <p className="lede">Join HireFlow in less than a minute.</p>
      <form className="auth-form" onSubmit={submit}>
        <div className="role-cards" role="radiogroup" aria-label="Account type">
          {TYPES.map(({ value, icon: Icon, title, text }) => {
            const selected = type === value;
            return (
              <button key={value} type="button" role="radio" aria-checked={selected} className="role-card" onClick={() => setType(value)}>
                {selected && <motion.span layoutId="role-ring" className="role-card-ring" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} />}
                <span className="role-card-icon"><Icon size={19} /></span>
                <span>
                  <strong>{title}</strong>
                  <small style={{ display: 'block', marginTop: 2 }}>{text}</small>
                </span>
                <AnimatePresence>
                  {selected && (
                    <motion.span className="role-card-check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                      <Check size={12} strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </div>

        <AnimatePresence initial={false}>
          {type === 'company' && (
            <motion.div key="company" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} style={{ overflow: 'hidden' }}>
              <div className="stack" style={{ paddingBottom: 2 }}>
                <Input label="Company name" required icon={<Building2 size={17} />} placeholder="Nebula Labs" value={form.companyName} onChange={set('companyName')} />
                <Alert tone="info">New companies are reviewed by an administrator. You can sign in right away, and you’ll get an email once you’re approved.</Alert>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Input label={type === 'company' ? 'Your name' : 'Full name'} required autoComplete="name" icon={<UserRound size={17} />} placeholder="Alex Morgan" value={form.name} onChange={set('name')} />
        <Input label={type === 'company' ? 'Work email' : 'Email'} type="email" required autoComplete="email" icon={<Mail size={17} />} placeholder="you@example.com" value={form.email} onChange={set('email')} />
        <PasswordInput strength autoComplete="new-password" required placeholder="At least 8 characters" value={form.password} onChange={set('password')} />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full" iconRight={loading ? undefined : <ArrowRight size={17} className="icon-nudge" />}>
          {type === 'company' ? 'Register my company' : 'Create account'}
        </Button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link className="link" href={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`}>Sign in</Link>
      </p>
    </motion.div>
  );
}
