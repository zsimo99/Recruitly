import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from '../common/roles.js';
import type { Company } from '../companies/company.entity.js';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) email: string;
  @Column() name: string;
  @Column({ select: false }) passwordHash: string;
  @Column({ type: 'enum', enum: Role }) role: Role;
  /** Null for candidates; set for admins and recruiters. */
  @ManyToOne('Company', 'users', { nullable: true, onDelete: 'CASCADE' }) company: Company | null;
  @Column({ type: 'uuid', nullable: true }) companyId: string | null;
  @CreateDateColumn() createdAt: Date;
}
