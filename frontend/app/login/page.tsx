'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api, session, type User } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const res = await api<{ token: string; user: User }>('/auth/login', {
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
      <h1>Log in</h1>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      <button>Log in</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
