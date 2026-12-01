import type { AuthTokensResponseDto, CurrentUserResponseDto } from '../types/api';

export const SYSTEM_PERMISSIONS = {
  USERS_READ: 'users:read',
  USERS_MANAGE: 'users:manage',
  ROLES_READ: 'roles:read',
  ROLES_MANAGE: 'roles:manage',
  CATALOGS_READ: 'catalogs:read',
  CATALOGS_MANAGE: 'catalogs:manage',
} as const;

export const SYSTEM_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  GENERAL_MANAGER: 'GM',
  OPERATIONS: 'OPERATIONS',
  LABORATORY: 'LAB',
  TREASURY: 'TREASURY',
  COMMERCIAL: 'COMMERCIAL',
} as const;

export interface AuthenticatedUser {
  id: string;
  companyId: string;
  email: string;
  fullName: string;
  isActive: boolean;
  roles: string[];
  permissions: string[];
}

export interface AuthSessionResult {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  user: AuthenticatedUser;
}

export function mapCurrentUserDto(dto: CurrentUserResponseDto): AuthenticatedUser {
  return {
    id: dto.id,
    companyId: dto.companyId,
    email: dto.email,
    fullName: dto.fullName,
    isActive: dto.isActive,
    roles: [...(dto.roles ?? [])],
    permissions: [...(dto.permissions ?? [])],
  };
}

export function mapAuthTokensDto(dto: AuthTokensResponseDto): AuthSessionResult {
  return {
    accessToken: dto.accessToken,
    accessTokenExpiresAt: dto.accessTokenExpiresAt,
    refreshToken: dto.refreshToken,
    refreshTokenExpiresAt: dto.refreshTokenExpiresAt,
    user: mapCurrentUserDto(dto.user),
  };
}

export function hasPermission(user: AuthenticatedUser | null, permission: string): boolean {
  if (!user) return false;
  if (user.roles.includes(SYSTEM_ROLES.SUPER_ADMIN)) return true;
  return user.permissions.includes(permission);
}

export function hasAnyPermission(user: AuthenticatedUser | null, permissions: readonly string[]): boolean {
  if (!user) return false;
  if (user.roles.includes(SYSTEM_ROLES.SUPER_ADMIN)) return true;
  return permissions.some((perm) => user.permissions.includes(perm));
}
