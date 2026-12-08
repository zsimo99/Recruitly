import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import type { Response } from 'express';
import { randomUUID } from 'node:crypto';
import { extname, resolve } from 'node:path';
import { diskStorage } from 'multer';
import { AuthUser, CurrentUser } from '../common/auth.guard.js';
import { Role, Roles, STAFF } from '../common/roles.js';
import { Stage } from './application.entity.js';
import { ApplicationsService } from './applications.service.js';

const CV_TYPES = ['.pdf', '.doc', '.docx'];
export const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR ?? 'uploads');

class ApplyDto {
  @IsOptional() @IsString() @MaxLength(5000) coverLetter?: string;
}

class MoveStageDto {
  @IsEnum(Stage) stage: Stage;
}

@Controller()
export class ApplicationsController {
  constructor(private readonly apps: ApplicationsService) {}

  @Roles(Role.Candidate) @Post('jobs/:jobId/applications')
  @UseInterceptors(
    FileInterceptor('cv', {
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`),
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) =>
        CV_TYPES.includes(extname(file.originalname).toLowerCase())
          ? cb(null, true)
          : cb(new BadRequestException('CV must be a PDF, DOC or DOCX file'), false),
    }),
  )
  apply(
    @CurrentUser() me: AuthUser,
    @Param('jobId', ParseUUIDPipe) jobId: string,
    @UploadedFile() cv: Express.Multer.File | undefined,
    @Body() dto: ApplyDto,
  ) {
    if (!cv) throw new BadRequestException('A CV file is required (field "cv")');
    return this.apps.apply(me, jobId, cv, dto.coverLetter);
  }

  @Roles(...STAFF) @Get('jobs/:jobId/applications')
  listForJob(@CurrentUser() me: AuthUser, @Param('jobId', ParseUUIDPipe) jobId: string) {
    return this.apps.listForJob(me, jobId);
  }

  @Roles(...STAFF) @Get('applications')
  listForCompany(@CurrentUser() me: AuthUser) {
    return this.apps.listForCompany(me);
  }

  @Roles(Role.Candidate) @Get('applications/mine')
  listMine(@CurrentUser() me: AuthUser) {
    return this.apps.listMine(me);
  }

  @Roles(...STAFF) @Patch('applications/:id/stage')
  moveStage(@CurrentUser() me: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: MoveStageDto) {
    return this.apps.moveStage(me, id, dto.stage);
  }

  @Get('applications/:id/cv')
  async downloadCv(@CurrentUser() me: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Res() res: Response) {
    const app = await this.apps.getVisible(me, id);
    res.download(app.cvPath, app.cvOriginalName);
  }
}
