'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, session, type User } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [asCompany, setAsCompany] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const res = await api<{ token: string; user: User }>(asCompany ? '/auth/register-company' : '/auth/register', {
        method: 'POST',
        json: Object.fromEntries(new FormData(e.currentTarget)),
      });
      session.save(res.token, res.user);
      router.push('/dashboard');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>Sign up</h1>
      <div className="row">
        <label><input type="radio" checked={!asCompany} onChange={() => setAsCompany(false)} /> User — I'm looking for a job</label>
        <label><input type="radio" checked={asCompany} onChange={() => setAsCompany(true)} /> Company — I'm hiring</label>
      </div>
      {asCompany && <p className="muted">Company accounts are reviewed by an administrator before you can post jobs.</p>}
      {asCompany && <input name="companyName" placeholder="Company name" required />}
      <input name="name" placeholder="Your name" required />
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password (min 8 characters)" minLength={8} required />
      <button>Create account</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
