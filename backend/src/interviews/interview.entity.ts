import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Application } from '../applications/application.entity.js';

@Entity()
export class Interview {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne('Application', 'interviews', { onDelete: 'CASCADE' }) application: Application;
  @Column('uuid') applicationId: string;
  @Column({ type: 'timestamptz' }) scheduledAt: Date;
  @Column({ default: 60 }) durationMinutes: number;
  /** Room, address or meeting link. */
  @Column({ default: '' }) location: string;
  @Column({ type: 'text', default: '' }) notes: string;
  @CreateDateColumn() createdAt: Date;
}
