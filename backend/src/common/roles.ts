import { SetMetadata } from '@nestjs/common';

export enum Role {
  Admin = 'admin',
  Recruiter = 'recruiter',
  Candidate = 'candidate',
}

export const ROLES_KEY = 'roles';
/** Restrict a route to the given roles. Routes without @Roles only require a valid token. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export const PUBLIC_KEY = 'public';
/** Skip authentication for a route. */
export const Public = () => SetMetadata(PUBLIC_KEY, true);

export const STAFF = [Role.Admin, Role.Recruiter];
