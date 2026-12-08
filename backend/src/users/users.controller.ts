import { Body, Controller, Get, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsEmail, IsIn, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { Repository } from 'typeorm';
import { AuthService } from '../auth/auth.service.js';
import { AuthUser, CurrentUser } from '../common/auth.guard.js';
import { Role, Roles } from '../common/roles.js';
import { User } from './user.entity.js';

class CreateStaffDto {
  @IsString() @IsNotEmpty() name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsIn([Role.Admin, Role.Recruiter]) role: Role.Admin | Role.Recruiter;
}

/** Company admins manage the admin and recruiter accounts of their own company. */
@Controller('users')
@Roles(Role.Admin)
export class UsersController {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly auth: AuthService,
  ) {}

  @Get()
  list(@CurrentUser() me: AuthUser) {
    return this.users.find({ where: { companyId: me.companyId! }, order: { createdAt: 'ASC' } });
  }

  @Post()
  async create(@CurrentUser() me: AuthUser, @Body() dto: CreateStaffDto) {
    await this.auth.ensureEmailFree(dto.email);
    const { passwordHash: _, ...user } = await this.users.save(
      this.users.create({
        name: dto.name,
        email: dto.email.toLowerCase(),
        passwordHash: await AuthService.hash(dto.password),
        role: dto.role,
        companyId: me.companyId,
      }),
    );
    return user;
  }
}
