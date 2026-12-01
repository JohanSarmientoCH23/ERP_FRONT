import type {
  PermissionResponseDto,
  RoleDetailResponseDto,
  RoleSummaryResponseDto,
  UserDetailResponseDto,
} from '../types/api';

export interface RoleSummary {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface UserRecord {
  id: string;
  companyId: string;
  email: string;
  fullName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  roles: RoleSummary[];
  permissions: string[];
}

export interface PermissionItem {
  id: string;
  code: string;
  module: string;
  description: string;
}

export interface RoleDetail {
  id: string;
  code: string;
  name: string;
  description: string;
  permissions: PermissionItem[];
}

export type UserStatusFilter = 'all' | 'active' | 'inactive';

export function mapRoleSummaryDto(dto: RoleSummaryResponseDto): RoleSummary {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    description: dto.description ?? '',
  };
}

export function mapUserDetailDto(dto: UserDetailResponseDto): UserRecord {
  return {
    id: dto.id,
    companyId: dto.companyId,
    email: dto.email,
    fullName: dto.fullName,
    isActive: dto.isActive,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    roles: (dto.roles ?? []).map(mapRoleSummaryDto),
    permissions: [...(dto.permissions ?? [])],
  };
}

export function mapPermissionDto(dto: PermissionResponseDto): PermissionItem {
  return {
    id: dto.id,
    code: dto.code,
    module: dto.module,
    description: dto.description ?? '',
  };
}

export function mapRoleDetailDto(dto: RoleDetailResponseDto): RoleDetail {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    description: dto.description ?? '',
    permissions: (dto.permissions ?? []).map(mapPermissionDto),
  };
}
