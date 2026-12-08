import Link from 'next/link';
import { useId } from 'react';

export function LogoMark({ size = 30 }: { size?: number }) {
  const id = `lg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a78bfa" />
          <stop offset="0.55" stopColor="#6366f1" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${id})`} />
      <path d="M8.5 21.5c3.4 0 4.4-11 8-11 3.1 0 2.9 6.5 7 6.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="8.5" cy="21.5" r="2.3" fill="#fff" />
      <circle cx="23.5" cy="17" r="2.3" fill="#fff" />
    </svg>
  );
}

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="HireFlow home">
      <LogoMark />
      <span>HireFlow</span>
    </Link>
  );
}
