import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { User } from '../users/user.entity.js';
import type { Job } from '../jobs/job.entity.js';

export enum CompanyStatus {
  Pending = 'pending',
  Approved = 'approved',
  Rejected = 'rejected',
}

@Entity()
export class Company {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  /** New companies start pending; only approved companies can post jobs or see applicants. */
  @Column({ type: 'enum', enum: CompanyStatus, default: CompanyStatus.Pending }) status: CompanyStatus;
  @OneToMany('User', 'company') users: User[];
  @OneToMany('Job', 'company') jobs: Job[];
  @CreateDateColumn() createdAt: Date;
}
