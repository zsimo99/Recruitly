'use client';

import { ArrowRight, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, safeNext, type User } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { firstName } from '@/lib/format';
import { useToast } from '../toast';
import { Alert, Button, EASE, Input } from '../ui';
import { PasswordInput } from './password-input';

export function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const router = useRouter();
  const toast = useToast();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  async function login(creds: { email: string; password: string }, key: string) {
    setBusy(key);
    setError('');
    try {
      const res = await api<{ token: string; user: User }>('/auth/login', { method: 'POST', json: creds });
      signIn(res.token, res.user);
      toast.success(`Welcome back, ${firstName(res.user.name)}!`);
      router.push(next ?? '/dashboard');
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    login({ email, password }, 'form');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
      <h1>Welcome back</h1>
      <p className="lede">Sign in to your HireFlow account.</p>
      <form className="auth-form" onSubmit={submit}>
        <Input label="Email" type="email" autoComplete="email" required icon={<Mail size={17} />} placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordInput autoComplete="current-password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" variant="primary" size="lg" loading={busy === 'form'} disabled={!!busy} className="w-full" iconRight={busy === 'form' ? undefined : <ArrowRight size={17} className="icon-nudge" />}>
          Sign in
        </Button>
      </form>

      <p className="auth-switch">
        New to HireFlow? <Link className="link" href={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`}>Create an account</Link>
      </p>
    </motion.div>
  );
}
