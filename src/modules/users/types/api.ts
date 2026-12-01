export interface RoleSummaryResponseDto {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

export interface UserDetailResponseDto {
  id: string;
  companyId: string;
  email: string;
  fullName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  roles: RoleSummaryResponseDto[];
  permissions: string[];
}

export interface CreateUserRequestDto {
  companyId?: string | null;
  email: string;
  password: string;
  fullName: string;
  roleIds?: string[];
}

export interface UpdateUserRequestDto {
  fullName: string;
  email: string;
  isActive: boolean;
}

export interface AssignUserRolesRequestDto {
  roleIds: string[];
}

export interface PermissionResponseDto {
  id: string;
  code: string;
  module: string;
  description?: string | null;
}

export interface RoleDetailResponseDto {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  permissions: PermissionResponseDto[];
}

export interface CreateRoleRequestDto {
  code: string;
  name: string;
  description?: string | null;
  permissionIds?: string[];
}

export interface UpdateRoleRequestDto {
  name: string;
  description?: string | null;
}

export interface AssignRolePermissionsRequestDto {
  permissionIds: string[];
}

export interface CreatePermissionRequestDto {
  code: string;
  module: string;
  description?: string | null;
}
