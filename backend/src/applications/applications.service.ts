import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/auth.guard.js';
import { Role } from '../common/roles.js';
import { CompanyStatus } from '../companies/company.entity.js';
import { Job, JobStatus } from '../jobs/job.entity.js';
import { MailService } from '../mail/mail.service.js';
import { User } from '../users/user.entity.js';
import { Application, Stage } from './application.entity.js';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application) private readonly apps: Repository<Application>,
    @InjectRepository(Job) private readonly jobs: Repository<Job>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly mail: MailService,
  ) {}

  async apply(me: AuthUser, jobId: string, cv: Express.Multer.File, coverLetter = '') {
    const job = await this.jobs.findOne({ where: { id: jobId }, relations: { company: true } });
    if (!job || job.status !== JobStatus.Open || job.company.status !== CompanyStatus.Approved) throw new NotFoundException('Job not found or closed');
    if (await this.apps.existsBy({ jobId, candidateId: me.id })) {
      throw new ConflictException('You already applied to this job');
    }
    const app = await this.apps.save(
      this.apps.create({
        jobId,
        candidateId: me.id,
        coverLetter,
        cvPath: cv.path,
        cvOriginalName: cv.originalname,
      }),
    );

    const candidate = await this.users.findOneByOrFail({ id: me.id });
    await this.mail.send(
      candidate.email,
      `Application received: ${job.title}`,
      `Hi ${candidate.name},\n\nThanks for applying to "${job.title}" at ${job.company.name}. We'll be in touch.\n\n— HireFlow`,
    );
    const staff = await this.users.find({ where: { companyId: job.companyId } });
    await Promise.all(
      staff.map((s) =>
        this.mail.send(s.email, `New application: ${job.title}`, `${candidate.name} applied to "${job.title}".`),
      ),
    );
    return app;
  }

  listForJob(me: AuthUser, jobId: string) {
    return this.apps.find({
      where: { jobId, job: { companyId: me.companyId! } },
      relations: { candidate: true, interviews: true },
      order: { createdAt: 'ASC' },
    });
  }

  /** Every application to the caller's company, newest first. */
  listForCompany(me: AuthUser) {
    return this.apps.find({
      where: { job: { companyId: me.companyId! } },
      relations: { job: true, candidate: true, interviews: true },
      order: { createdAt: 'DESC' },
    });
  }

  listMine(me: AuthUser) {
    return this.apps.find({
      where: { candidateId: me.id },
      relations: { job: { company: true }, interviews: true },
      order: { createdAt: 'DESC' },
    });
  }

  /** Loads an application the caller may see: staff of the hiring company, or the candidate. */
  async getVisible(me: AuthUser, id: string) {
    const app = await this.apps.findOne({ where: { id }, relations: { job: { company: true }, candidate: true } });
    if (!app) throw new NotFoundException();
    const allowed = me.role === Role.Candidate ? app.candidateId === me.id : app.job.companyId === me.companyId;
    if (!allowed) throw new ForbiddenException();
    return app;
  }

  async moveStage(me: AuthUser, id: string, stage: Stage) {
    const app = await this.getVisible(me, id);
    if (app.stage === stage) return app;
    app.stage = stage;
    await this.apps.update(id, { stage });
    await this.mail.send(
      app.candidate.email,
      `Update on your application: ${app.job.title}`,
      `Hi ${app.candidate.name},\n\nYour application to "${app.job.title}" at ${app.job.company.name} ` +
        `is now at stage: ${stage}.\n\n— HireFlow`,
    );
    return app;
  }
}
