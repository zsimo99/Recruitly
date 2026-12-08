import { SetMetadata } from '@nestjs/common';

export enum Role {
  /** Platform administrator: approves companies. Seeded from ADMIN_EMAIL / ADMIN_PASSWORD. */
  Admin = 'admin',
  /** Owner of a company account: manages the company's team and jobs. */
  Company = 'company',
  /** Company staff member added by the owner. */
  Recruiter = 'recruiter',
  /** Regular user looking for a job. */
  Candidate = 'candidate',
}

export const ROLES_KEY = 'roles';
/** Restrict a route to the given roles. Routes without @Roles only require a valid token. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export const PUBLIC_KEY = 'public';
/** Skip authentication for a route. */
export const Public = () => SetMetadata(PUBLIC_KEY, true);

export const ALLOW_PENDING_KEY = 'allowPending';
/** Let company users reach a route before their company is approved. */
export const AllowPending = () => SetMetadata(ALLOW_PENDING_KEY, true);

/** Roles that act on behalf of a company. */
export const STAFF = [Role.Company, Role.Recruiter];
