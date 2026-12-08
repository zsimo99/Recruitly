import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Application } from './applications/application.entity.js';
import { ApplicationsModule } from './applications/applications.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AuthGuard } from './common/auth.guard.js';
import { CompaniesModule } from './companies/companies.module.js';
import { DemoModule } from './demo/demo.module.js';
import { Company } from './companies/company.entity.js';
import { Interview } from './interviews/interview.entity.js';
import { InterviewsModule } from './interviews/interviews.module.js';
import { Job } from './jobs/job.entity.js';
import { JobsModule } from './jobs/jobs.module.js';
import { MailModule } from './mail/mail.module.js';
import { User } from './users/user.entity.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL ?? 'postgres://hireflow:hireflow@localhost:5432/hireflow',
      entities: [Company, User, Job, Application, Interview],
      // Fine for this first cut; switch to migrations before production.
      synchronize: process.env.DB_SYNC !== 'false',
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
      signOptions: { expiresIn: '7d' },
    }),
    MailModule,
    AuthModule,
    CompaniesModule,
    UsersModule,
    JobsModule,
    ApplicationsModule,
    InterviewsModule,
    DemoModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
