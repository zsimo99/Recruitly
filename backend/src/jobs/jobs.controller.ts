import { Body, Controller, Get, NotFoundException, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { AuthUser, CurrentUser } from '../common/auth.guard.js';
import { Public, Roles, STAFF } from '../common/roles.js';
import { CompanyStatus } from '../companies/company.entity.js';
import { Application } from '../applications/application.entity.js';
import { Job, JobStatus } from './job.entity.js';

class CreateJobDto {
  @IsString() @IsNotEmpty() title: string;
  @IsString() @IsNotEmpty() description: string;
  @IsOptional() @IsString() location?: string;
}

class UpdateJobDto {
  @IsOptional() @IsString() @IsNotEmpty() title?: string;
  @IsOptional() @IsString() @IsNotEmpty() description?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsEnum(JobStatus) status?: JobStatus;
}

@Controller('jobs')
export class JobsController {
  constructor(
    @InjectRepository(Job) private readonly jobs: Repository<Job>,
    @InjectRepository(Application) private readonly apps: Repository<Application>,
  ) {}

  /** Public job board: open listings from every company. */
  @Public() @Get()
  listOpen() {
    return this.jobs.find({
      where: { status: JobStatus.Open, company: { status: CompanyStatus.Approved } },
      relations: { company: true },
      order: { createdAt: 'DESC' },
    });
  }

  /** All listings (open and closed) of the caller's company, with their applicant counts. */
  @Roles(...STAFF) @Get('company')
  async listCompany(@CurrentUser() me: AuthUser) {
    const jobs = await this.jobs.find({ where: { companyId: me.companyId! }, order: { createdAt: 'DESC' } });
    const counts: { jobId: string; count: number }[] = await this.apps
      .createQueryBuilder('a')
      .select('a.jobId', 'jobId')
      .addSelect('COUNT(*)::int', 'count')
      .innerJoin('a.job', 'job')
      .where('job.companyId = :companyId', { companyId: me.companyId })
      .groupBy('a.jobId')
      .getRawMany();
    const byJob = new Map(counts.map((c) => [c.jobId, c.count]));
    return jobs.map((job) => ({ ...job, applicationCount: byJob.get(job.id) ?? 0 }));
  }

  @Public() @Get(':id')
  async get(@Param('id', ParseUUIDPipe) id: string) {
    const job = await this.jobs.findOne({
      where: { id, company: { status: CompanyStatus.Approved } },
      relations: { company: true },
    });
    if (!job) throw new NotFoundException();
    return job;
  }

  @Roles(...STAFF) @Post()
  create(@CurrentUser() me: AuthUser, @Body() dto: CreateJobDto) {
    return this.jobs.save(this.jobs.create({ ...dto, companyId: me.companyId! }));
  }

  @Roles(...STAFF) @Patch(':id')
  async update(@CurrentUser() me: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateJobDto) {
    const job = await this.jobs.findOneBy({ id, companyId: me.companyId! });
    if (!job) throw new NotFoundException();
    return this.jobs.save(Object.assign(job, dto));
  }
}
