import { ArrowUpRight, Clock, MapPin } from 'lucide-react';
import Link from 'next/link';
import type { Job } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import { Avatar, Skeleton } from './ui';

export function JobCard({ job }: { job: Job }) {
  return (
    <Link href={`/jobs/${job.id}`} className="job-card">
      <Avatar name={job.company?.name ?? job.title} size={46} square />
      <div className="job-card-body">
        <div className="job-card-top">
          <h3>{job.title}</h3>
          <ArrowUpRight className="job-card-arrow" size={18} />
        </div>
        <p className="job-card-company">{job.company?.name}</p>
        <div className="job-card-meta">
          <span><MapPin size={14} /> {job.location}</span>
          <span><Clock size={14} /> {timeAgo(job.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}

export function JobCardSkeleton() {
  return (
    <div className="job-card" aria-hidden>
      <Skeleton width={46} height={46} radius={13} />
      <div className="job-card-body stack-sm">
        <Skeleton width="60%" height={18} />
        <Skeleton width="35%" height={14} />
        <Skeleton width="50%" height={13} />
      </div>
    </div>
  );
}
