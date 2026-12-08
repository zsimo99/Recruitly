import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { User } from '../users/user.entity.js';
import type { Job } from '../jobs/job.entity.js';

@Entity()
export class Company {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @OneToMany('User', 'company') users: User[];
  @OneToMany('Job', 'company') jobs: Job[];
  @CreateDateColumn() createdAt: Date;
}
