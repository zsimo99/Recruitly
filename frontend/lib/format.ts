const rtf = () => new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

export const fmtDate = (d: string | Date) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(d));
export const fmtTime = (d: string | Date) => new Intl.DateTimeFormat(undefined, { timeStyle: 'short' }).format(new Date(d));
export const fmtDateTime = (d: string | Date) =>
  new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(d));
/** "Dec 9, 10:00 AM" — for tight spaces like kanban cards. */
export const shortDateTime = (d: string | Date) =>
  new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(d));

/** "3 days ago", "in 2 hours", "yesterday". */
export function timeAgo(d: string | Date) {
  const diff = (new Date(d).getTime() - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [unit, secs] of units) if (Math.abs(diff) >= secs) return rtf().format(Math.round(diff / secs), unit);
  return 'just now';
}

/** "Today", "Tomorrow" or a full date, for grouping an agenda. */
export function dayLabel(d: string | Date) {
  const date = new Date(d);
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(date) - start(new Date())) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(date);
}

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?';

export const firstName = (name = '') => name.split(/\s+/)[0] ?? name;

export function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const GRADIENTS = [
  ['#8b5cf6', '#6366f1'], ['#ec4899', '#8b5cf6'], ['#06b6d4', '#3b82f6'], ['#f59e0b', '#ef4444'],
  ['#10b981', '#06b6d4'], ['#6366f1', '#22d3ee'], ['#f43f5e', '#f59e0b'], ['#14b8a6', '#6366f1'],
];
/** A stable gradient per name, for avatars. */
export function avatarGradient(name = '') {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [a, b] = GRADIENTS[h % GRADIENTS.length]!;
  return `linear-gradient(135deg, ${a}, ${b})`;
}

export const pluralize = (n: number, word: string, plural = `${word}s`) => `${n} ${n === 1 ? word : plural}`;
