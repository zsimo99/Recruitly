import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity.js';
import { CompaniesController } from './companies.controller.js';
import { Company } from './company.entity.js';

@Module({ imports: [TypeOrmModule.forFeature([Company, User])], controllers: [CompaniesController] })
export class CompaniesModule {}
