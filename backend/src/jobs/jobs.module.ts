import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Application } from '../applications/application.entity.js';
import { Job } from './job.entity.js';
import { JobsController } from './jobs.controller.js';

@Module({ imports: [TypeOrmModule.forFeature([Job, Application])], controllers: [JobsController] })
export class JobsModule {}
