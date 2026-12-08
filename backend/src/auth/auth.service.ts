import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { Role } from '../common/roles.js';
import { Company } from '../companies/company.entity.js';
import { MailService } from '../mail/mail.service.js';
import { User } from '../users/user.entity.js';
import { LoginDto, RegisterCandidateDto, RegisterCompanyDto } from './auth.dto.js';

@Injectable()
export class AuthService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly dataSource: DataSource,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
  ) {}

  /** Creates the platform admin from ADMIN_EMAIL / ADMIN_PASSWORD if it does not exist yet. */
  async onApplicationBootstrap() {
    const email = process.env.ADMIN_EMAIL?.toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) {
      this.logger.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set: no platform admin to approve companies');
      return;
    }
    if (await this.users.existsBy({ email })) return;
    await this.users.save(
      this.users.create({ name: 'Administrator', email, passwordHash: await AuthService.hash(password), role: Role.Admin }),
    );
    this.logger.log(`Created platform admin ${email}`);
  }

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

  /** Creates a pending company and its owner account in one transaction, then notifies the platform admins. */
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
          role: Role.Company,
          companyId: company.id,
        }),
      );
    });
    const admins = await this.users.findBy({ role: Role.Admin });
    await Promise.all(
      admins.map((a) =>
        this.mail.send(
          a.email,
          `New company awaiting approval: ${dto.companyName}`,
          `${dto.name} <${user.email}> registered "${dto.companyName}". Review it in the admin dashboard.`,
        ),
      ),
    );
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

  /** Returns a token and the user, with their company (and its approval status) when they have one. */
  private async issue(user: User) {
    const token = await this.jwt.signAsync({ sub: user.id, role: user.role, companyId: user.companyId });
    return { token, user: await this.me(user.id) };
  }
}
