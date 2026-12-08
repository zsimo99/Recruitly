import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { Company, CompanyStatus } from '../companies/company.entity.js';
import { ALLOW_PENDING_KEY, PUBLIC_KEY, ROLES_KEY, Role } from './roles.js';

export interface AuthUser {
  id: string;
  role: Role;
  companyId: string | null;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const targets = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, targets)) return true;

    const req = ctx.switchToHttp().getRequest();
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedException();

    let payload: { sub: string; role: Role; companyId: string | null };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException();
    }
    req.user = { id: payload.sub, role: payload.role, companyId: payload.companyId } satisfies AuthUser;

    const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, targets);
    if (roles?.length && !roles.includes(payload.role)) throw new ForbiddenException();

    // Company users can do nothing until the platform admin approves their company.
    // Checked against the database so approval takes effect without a new token.
    if (payload.companyId && !this.reflector.getAllAndOverride<boolean>(ALLOW_PENDING_KEY, targets)) {
      const company = await this.dataSource.getRepository(Company).findOneBy({ id: payload.companyId });
      if (company?.status !== CompanyStatus.Approved) {
        throw new ForbiddenException(
          company?.status === CompanyStatus.Rejected
            ? 'Your company was not approved'
            : 'Your company is awaiting approval by an administrator',
        );
      }
    }
    return true;
  }
}

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser => ctx.switchToHttp().getRequest().user,
);
