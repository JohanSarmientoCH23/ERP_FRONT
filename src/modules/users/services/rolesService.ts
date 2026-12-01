import { ENDPOINTS } from '../../../services/endpoints';
import { apiClient } from '../../../services/http/apiClient';
import {
  mapPermissionDto,
  mapRoleDetailDto,
  type PermissionItem,
  type RoleDetail,
} from '../domain/models';
import type {
  AssignRolePermissionsRequestDto,
  CreatePermissionRequestDto,
  CreateRoleRequestDto,
  PermissionResponseDto,
  RoleDetailResponseDto,
  UpdateRoleRequestDto,
} from '../types/api';

export const rolesService = {
  async listRoles(): Promise<RoleDetail[]> {
    const dtos = await apiClient.get<RoleDetailResponseDto[]>(ENDPOINTS.roles.list);
    return dtos.map(mapRoleDetailDto);
  },

  async getRoleById(id: string): Promise<RoleDetail> {
    const dto = await apiClient.get<RoleDetailResponseDto>(ENDPOINTS.roles.byId(id));
    return mapRoleDetailDto(dto);
  },

  async createRole(payload: CreateRoleRequestDto): Promise<RoleDetail> {
    const dto = await apiClient.post<RoleDetailResponseDto>(ENDPOINTS.roles.create, payload);
    return mapRoleDetailDto(dto);
  },

  async updateRole(id: string, payload: UpdateRoleRequestDto): Promise<RoleDetail> {
    const dto = await apiClient.put<RoleDetailResponseDto>(ENDPOINTS.roles.update(id), payload);
    return mapRoleDetailDto(dto);
  },

  async assignPermissions(id: string, payload: AssignRolePermissionsRequestDto): Promise<RoleDetail> {
    const dto = await apiClient.put<RoleDetailResponseDto>(
      ENDPOINTS.roles.assignPermissions(id),
      payload
    );
    return mapRoleDetailDto(dto);
  },

  async listPermissions(moduleName?: string): Promise<PermissionItem[]> {
    const dtos = await apiClient.get<PermissionResponseDto[]>(
      ENDPOINTS.roles.permissions(moduleName)
    );
    return dtos.map(mapPermissionDto);
  },

  async createPermission(payload: CreatePermissionRequestDto): Promise<PermissionItem> {
    const dto = await apiClient.post<PermissionResponseDto>(
      ENDPOINTS.roles.createPermission,
      payload
    );
    return mapPermissionDto(dto);
  },
};
