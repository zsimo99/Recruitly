'use client';

import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';
import { Input } from '../ui';

export function PasswordInput({ label = 'Password', strength, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label?: string; strength?: boolean }) {
  const [show, setShow] = useState(false);
  const value = String(rest.value ?? '');
  return (
    <div className="stack-sm">
      <Input
        label={label}
        type={show ? 'text' : 'password'}
        icon={<Lock size={17} />}
        trailing={
          <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        }
        {...rest}
      />
      {strength && value && <StrengthMeter password={value} />}
    </div>
  );
}

const LEVELS = [
  { label: 'Too short', color: 'var(--danger)' },
  { label: 'Weak', color: 'var(--danger)' },
  { label: 'Fair', color: 'var(--warning)' },
  { label: 'Good', color: 'var(--st-hired)' },
  { label: 'Strong', color: 'var(--success)' },
];

function StrengthMeter({ password }: { password: string }) {
  const score =
    password.length < 8
      ? 0
      : [true, /[a-z]/.test(password) && /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password) || password.length >= 14].filter(Boolean).length;
  const level = LEVELS[score]!;
  return (
    <div>
      <div className="strength" aria-hidden>
        {[1, 2, 3, 4].map((i) => <span key={i} style={i <= score ? { background: level.color } : undefined} />)}
      </div>
      <p className="hint" style={{ marginTop: 6 }}>
        Password strength: <span style={{ color: 'var(--text)' }}>{level.label}</span>
        {score === 0 && ' — use at least 8 characters'}
      </p>
    </div>
  );
}
