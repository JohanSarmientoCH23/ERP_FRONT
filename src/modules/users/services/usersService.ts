import { ENDPOINTS } from '../../../services/endpoints';
import { apiClient } from '../../../services/http/apiClient';
import { mapUserDetailDto, type UserRecord } from '../domain/models';
import type {
  AssignUserRolesRequestDto,
  CreateUserRequestDto,
  UpdateUserRequestDto,
  UserDetailResponseDto,
} from '../types/api';

export const usersService = {
  async list(params?: { companyId?: string; search?: string }): Promise<UserRecord[]> {
    const dtos = await apiClient.get<UserDetailResponseDto[]>(ENDPOINTS.users.list(params));
    return dtos.map(mapUserDetailDto);
  },

  async getById(id: string): Promise<UserRecord> {
    const dto = await apiClient.get<UserDetailResponseDto>(ENDPOINTS.users.byId(id));
    return mapUserDetailDto(dto);
  },

  async create(payload: CreateUserRequestDto): Promise<UserRecord> {
    const dto = await apiClient.post<UserDetailResponseDto>(ENDPOINTS.users.create, payload);
    return mapUserDetailDto(dto);
  },

  async update(id: string, payload: UpdateUserRequestDto): Promise<UserRecord> {
    const dto = await apiClient.put<UserDetailResponseDto>(ENDPOINTS.users.update(id), payload);
    return mapUserDetailDto(dto);
  },

  async assignRoles(id: string, payload: AssignUserRolesRequestDto): Promise<UserRecord> {
    const dto = await apiClient.put<UserDetailResponseDto>(ENDPOINTS.users.assignRoles(id), payload);
    return mapUserDetailDto(dto);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete<void>(ENDPOINTS.users.remove(id));
  },
};
