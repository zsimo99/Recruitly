import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { Role } from '../common/roles.js';
import { Company } from '../companies/company.entity.js';
import { User } from '../users/user.entity.js';
import { LoginDto, RegisterCandidateDto, RegisterCompanyDto } from './auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly dataSource: DataSource,
    private readonly jwt: JwtService,
  ) {}

  static hash(password: string) {
    return bcrypt.hash(password, 10);
  }

  async ensureEmailFree(email: string) {
    if (await this.users.existsBy({ email: email.toLowerCase() })) {
      throw new ConflictException('Email already registered');
    }
  }

  async registerCandidate(dto: RegisterCandidateDto) {
    await this.ensureEmailFree(dto.email);
    const user = await this.users.save(
      this.users.create({
        name: dto.name,
        email: dto.email.toLowerCase(),
        passwordHash: await AuthService.hash(dto.password),
        role: Role.Candidate,
        companyId: null,
      }),
    );
    return this.issue(user);
  }

  /** Creates a company and its first admin account in one transaction. */
  async registerCompany(dto: RegisterCompanyDto) {
    await this.ensureEmailFree(dto.email);
    const passwordHash = await AuthService.hash(dto.password);
    const user = await this.dataSource.transaction(async (m) => {
      const company = await m.save(m.create(Company, { name: dto.companyName }));
      return m.save(
        m.create(User, {
          name: dto.name,
          email: dto.email.toLowerCase(),
          passwordHash,
          role: Role.Admin,
          companyId: company.id,
        }),
      );
    });
    return this.issue(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({
      where: { email: dto.email.toLowerCase() },
      select: { id: true, email: true, name: true, role: true, companyId: true, passwordHash: true },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issue(user);
  }

  async me(id: string) {
    const user = await this.users.findOne({ where: { id }, relations: { company: true } });
    if (!user) throw new NotFoundException();
    return user;
  }

  private async issue(user: User) {
    const token = await this.jwt.signAsync({ sub: user.id, role: user.role, companyId: user.companyId });
    const { passwordHash: _, ...safe } = user;
    return { token, user: safe };
  }
}
