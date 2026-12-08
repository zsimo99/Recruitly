import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplicationsModule } from '../applications/applications.module.js';
import { Interview } from './interview.entity.js';
import { InterviewsController } from './interviews.controller.js';

@Module({ imports: [TypeOrmModule.forFeature([Interview]), ApplicationsModule], controllers: [InterviewsController] })
export class InterviewsModule {}
