import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsDateString, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { Stage } from '../applications/application.entity.js';
import { ApplicationsService } from '../applications/applications.service.js';
import { AuthUser, CurrentUser } from '../common/auth.guard.js';
import { Role, Roles, STAFF } from '../common/roles.js';
import { MailService } from '../mail/mail.service.js';
import { Interview } from './interview.entity.js';

class ScheduleInterviewDto {
  @IsDateString() scheduledAt: string;
  @IsOptional() @IsInt() @Min(15) @Max(480) durationMinutes?: number;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() notes?: string;
}

@Controller()
export class InterviewsController {
  constructor(
    @InjectRepository(Interview) private readonly interviews: Repository<Interview>,
    private readonly apps: ApplicationsService,
    private readonly mail: MailService,
  ) {}

  /** Schedules an interview, moves the application to the interview stage and emails the candidate. */
  @Roles(...STAFF) @Post('applications/:id/interviews')
  async schedule(@CurrentUser() me: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: ScheduleInterviewDto) {
    const app = await this.apps.getVisible(me, id);
    const interview = await this.interviews.save(
      this.interviews.create({ ...dto, scheduledAt: new Date(dto.scheduledAt), applicationId: app.id }),
    );
    if (app.stage === Stage.Applied || app.stage === Stage.Screening) {
      await this.apps.moveStage(me, id, Stage.Interview);
    }
    await this.mail.send(
      app.candidate.email,
      `Interview scheduled: ${app.job.title}`,
      `Hi ${app.candidate.name},\n\nYour interview for "${app.job.title}" at ${app.job.company.name} is scheduled for ` +
        `${interview.scheduledAt.toUTCString()} (${interview.durationMinutes} min).` +
        (interview.location ? `\nWhere: ${interview.location}` : '') +
        `\n\n— HireFlow`,
    );
    return interview;
  }

  /** Upcoming interviews: the company's for staff, the candidate's own otherwise. */
  @Roles(Role.Candidate, ...STAFF) @Get('interviews')
  upcoming(@CurrentUser() me: AuthUser) {
    const scope =
      me.role === Role.Candidate
        ? { application: { candidateId: me.id } }
        : { application: { job: { companyId: me.companyId! } } };
    return this.interviews.find({
      where: { ...scope, scheduledAt: MoreThanOrEqual(new Date()) },
      relations: { application: { job: { company: true }, candidate: true } },
      order: { scheduledAt: 'ASC' },
    });
  }
}
