import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Company } from '../companies/company.entity.js';
import type { Application } from '../applications/application.entity.js';

export enum JobStatus {
  Open = 'open',
  Closed = 'closed',
}

@Entity()
export class Job {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() title: string;
  @Column('text') description: string;
  @Column({ default: 'Remote' }) location: string;
  @Column({ type: 'enum', enum: JobStatus, default: JobStatus.Open }) status: JobStatus;
  @ManyToOne('Company', 'jobs', { onDelete: 'CASCADE' }) company: Company;
  @Column('uuid') companyId: string;
  @OneToMany('Application', 'job') applications: Application[];
  @CreateDateColumn() createdAt: Date;
}
