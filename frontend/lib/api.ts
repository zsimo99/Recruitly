'use client';

export type Role = 'admin' | 'company' | 'recruiter' | 'candidate';
export type CompanyStatus = 'pending' | 'approved' | 'rejected';
export type JobStatus = 'open' | 'closed';
export const STAGES = ['applied', 'screening', 'interview', 'offer', 'hired', 'rejected'] as const;
export type Stage = (typeof STAGES)[number];

export interface Company { id: string; name: string; status: CompanyStatus; createdAt: string; users?: User[] }
export interface User {
  id: string; name: string; email: string; role: Role; companyId: string | null;
  company?: Company | null; createdAt?: string;
}
export interface Job {
  id: string; title: string; description: string; location: string; status: JobStatus;
  companyId: string; company?: Company; createdAt: string; applicationCount?: number;
}
export interface Interview {
  id: string; applicationId: string; scheduledAt: string; durationMinutes: number;
  location: string; notes: string; application?: Application;
}
export interface Application {
  id: string; jobId: string; candidateId: string; stage: Stage; coverLetter: string;
  cvOriginalName: string; createdAt: string; job?: Job; candidate?: User; interviews?: Interview[];
}
export interface DemoInfo { enabled: boolean; password?: string; accounts?: { role: Role; name: string; email: string }[] }

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

const TOKEN = 'hireflow.token';
const USER = 'hireflow.user';
export const SIGNED_OUT_EVENT = 'hireflow:signed-out';

export const storage = {
  token: () => (typeof window === 'undefined' ? null : localStorage.getItem(TOKEN)),
  user(): User | null {
    if (typeof window === 'undefined') return null;
    try {
      return JSON.parse(localStorage.getItem(USER) ?? 'null');
    } catch {
      return null;
    }
  },
  save(token: string, user: User) {
    localStorage.setItem(TOKEN, token);
    localStorage.setItem(USER, JSON.stringify(user));
  },
  setUser: (user: User) => localStorage.setItem(USER, JSON.stringify(user)),
  clear() {
    localStorage.removeItem(TOKEN);
    localStorage.removeItem(USER);
  },
};

/** Calls the backend through the /api rewrite. Throws ApiError with the API's message on failure. */
export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init;
  const headers = new Headers(rest.headers);
  const token = storage.token();
  if (token) headers.set('authorization', `Bearer ${token}`);
  let body = rest.body;
  if (json !== undefined) {
    headers.set('content-type', 'application/json');
    body = JSON.stringify(json);
  }
  const res = await fetch(`/api${path}`, { ...rest, headers, body });
  if (!res.ok) {
    if (res.status === 401 && token) {
      storage.clear();
      window.dispatchEvent(new Event(SIGNED_OUT_EVENT));
    }
    const err = await res.json().catch(() => ({}));
    const msg = Array.isArray(err.message) ? err.message.join(', ') : err.message;
    throw new ApiError(msg ?? `Request failed (${res.status})`, res.status);
  }
  const type = res.headers.get('content-type') ?? '';
  return (type.includes('json') ? res.json() : res.blob()) as Promise<T>;
}

/** Downloads a CV (an authenticated request, so a plain link would not work). */
export async function downloadCv(app: Application) {
  const blob = await api<Blob>(`/applications/${app.id}/cv`);
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: app.cvOriginalName });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let demoPromise: Promise<DemoInfo> | null = null;
/** Whether the backend runs in demo mode (cached for the session). */
export function getDemoInfo() {
  demoPromise ??= api<DemoInfo>('/demo').catch(() => ({ enabled: false }));
  return demoPromise;
}

/** Only allow same-site relative redirects. */
export function safeNext(next: string | null) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : null;
}
