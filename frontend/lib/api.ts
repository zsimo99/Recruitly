'use client';

export type Role = 'admin' | 'company' | 'recruiter' | 'candidate';
export type CompanyStatus = 'pending' | 'approved' | 'rejected';
export const STAGES = ['applied', 'screening', 'interview', 'offer', 'hired', 'rejected'] as const;
export type Stage = (typeof STAGES)[number];

export interface Company { id: string; name: string; status: CompanyStatus; createdAt?: string; users?: User[] }
export interface User { id: string; name: string; email: string; role: Role; companyId: string | null; company?: Company | null }
export interface Job { id: string; title: string; description: string; location: string; status: 'open' | 'closed'; company?: Company }
export interface Interview { id: string; scheduledAt: string; durationMinutes: number; location: string; application?: Application }
export interface Application {
  id: string; stage: Stage; coverLetter: string; cvOriginalName: string; createdAt: string;
  job?: Job; candidate?: User; interviews?: Interview[];
}

const TOKEN = 'hireflow.token';
const USER = 'hireflow.user';

export const session = {
  get user(): User | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(USER);
    return raw ? JSON.parse(raw) : null;
  },
  save(token: string, user: User) {
    localStorage.setItem(TOKEN, token);
    localStorage.setItem(USER, JSON.stringify(user));
  },
  update(user: User) {
    localStorage.setItem(USER, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN);
    localStorage.removeItem(USER);
  },
};

/** Calls the backend through the /api rewrite. Throws an Error with the API's message on failure. */
export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = localStorage.getItem(TOKEN);
  if (token) headers.set('authorization', `Bearer ${token}`);
  let body = init.body;
  if (init.json !== undefined) {
    headers.set('content-type', 'application/json');
    body = JSON.stringify(init.json);
  }
  const res = await fetch(`/api${path}`, { ...init, headers, body });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = Array.isArray(err.message) ? err.message.join(', ') : err.message;
    throw new Error(msg ?? `Request failed (${res.status})`);
  }
  const type = res.headers.get('content-type') ?? '';
  return (type.includes('json') ? res.json() : res.blob()) as Promise<T>;
}

/** Downloads a CV (an authenticated request, so a plain link would not work). */
export async function openCv(app: Application) {
  const blob = await api<Blob>(`/applications/${app.id}/cv`);
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: app.cvOriginalName });
  a.click();
  URL.revokeObjectURL(a.href);
}
