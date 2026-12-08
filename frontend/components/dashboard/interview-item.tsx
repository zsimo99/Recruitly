import { MapPin, Video } from 'lucide-react';
import type { Interview } from '@/lib/api';
import { fmtTime } from '@/lib/format';
import { Avatar } from '../ui';

const isOnline = (location: string) => /video|call|meet|zoom|teams|https?:\/\//i.test(location);

export function InterviewItem({ interview, viewer }: { interview: Interview; viewer: 'staff' | 'candidate' }) {
  const date = new Date(interview.scheduledAt);
  const app = interview.application;
  const title = viewer === 'staff' ? app?.candidate?.name : app?.job?.title;
  const sub = viewer === 'staff' ? app?.job?.title : app?.job?.company?.name;
  return (
    <div className="list-item">
      <div className="date-tile" aria-hidden>
        <small>{date.toLocaleDateString(undefined, { month: 'short' })}</small>
        <strong>{date.getDate()}</strong>
      </div>
      {viewer === 'staff' && app?.candidate && <Avatar name={app.candidate.name} size={34} />}
      <div className="list-item-main">
        <div className="list-item-title truncate">{title}</div>
        <div className="list-item-sub truncate">
          {fmtTime(date)} · {interview.durationMinutes} min · {sub}
        </div>
      </div>
      {interview.location && (
        <span className="chip hide-sm" style={{ maxWidth: 220 }}>
          {isOnline(interview.location) ? <Video size={14} /> : <MapPin size={14} />}
          <span className="truncate">{interview.location}</span>
        </span>
      )}
    </div>
  );
}
