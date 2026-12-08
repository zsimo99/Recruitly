import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';
import type { Job } from '../jobs/job.entity.js';
import type { User } from '../users/user.entity.js';
import type { Interview } from '../interviews/interview.entity.js';

/** Pipeline stages, in order. */
export enum Stage {
  Applied = 'applied',
  Screening = 'screening',
  Interview = 'interview',
  Offer = 'offer',
  Hired = 'hired',
  Rejected = 'rejected',
}

@Entity()
@Unique(['jobId', 'candidateId'])
export class Application {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne('Job', 'applications', { onDelete: 'CASCADE' }) job: Job;
  @Column('uuid') jobId: string;
  @ManyToOne('User', { onDelete: 'CASCADE' }) candidate: User;
  @Column('uuid') candidateId: string;
  @Column({ type: 'text', default: '' }) coverLetter: string;
  @Column() cvPath: string;
  @Column() cvOriginalName: string;
  @Column({ type: 'enum', enum: Stage, default: Stage.Applied }) stage: Stage;
  @OneToMany('Interview', 'application') interviews: Interview[];
  @CreateDateColumn() createdAt: Date;
}
