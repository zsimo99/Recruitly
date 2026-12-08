import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Job } from './job.entity.js';
import { JobsController } from './jobs.controller.js';

@Module({ imports: [TypeOrmModule.forFeature([Job])], controllers: [JobsController] })
export class JobsModule {}
