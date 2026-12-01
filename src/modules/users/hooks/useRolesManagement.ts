import { useCallback, useEffect, useMemo, useState } from 'react';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { PermissionItem, RoleDetail } from '../domain/models';
import { rolesService } from '../services/rolesService';
import type {
  CreatePermissionRequestDto,
  CreateRoleRequestDto,
  UpdateRoleRequestDto,
} from '../types/api';

export function useRolesManagement() {
  const [roles, setRoles] = useState<RoleDetail[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [moduleFilter, setModuleFilter] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async (modFilter = moduleFilter) => {
    setIsLoading(true);
    setError(null);
    try {
      const [rolesData, permissionsData] = await Promise.all([
        rolesService.listRoles(),
        rolesService.listPermissions(modFilter || undefined),
      ]);
      setRoles(rolesData);
      setPermissions(permissionsData);
      setSelectedRoleId((current) => {
        if (current && rolesData.some((r) => r.id === current)) return current;
        return rolesData[0]?.id ?? null;
      });
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No se pudieron cargar los roles y permisos.'));
    } finally {
      setIsLoading(false);
    }
  }, [moduleFilter]);

  useEffect(() => {
    void loadAll(moduleFilter);
  }, [loadAll, moduleFilter]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? null,
    [roles, selectedRoleId]
  );

  const permissionsByModule = useMemo(() => {
    const groups: Record<string, PermissionItem[]> = {};
    for (const perm of permissions) {
      const mod = perm.module || 'general';
      if (!groups[mod]) groups[mod] = [];
      groups[mod].push(perm);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [permissions]);

  const createRole = useCallback(async (payload: CreateRoleRequestDto): Promise<RoleDetail> => {
    const created = await rolesService.createRole(payload);
    setRoles((prev) => [...prev, created]);
    setSelectedRoleId(created.id);
    return created;
  }, []);

  const updateRole = useCallback(
    async (id: string, payload: UpdateRoleRequestDto): Promise<RoleDetail> => {
      const updated = await rolesService.updateRole(id, payload);
      setRoles((prev) => prev.map((r) => (r.id === id ? updated : r)));
      return updated;
    },
    []
  );

  const saveRolePermissions = useCallback(
    async (roleId: string, permissionIds: string[]): Promise<RoleDetail> => {
      const updated = await rolesService.assignPermissions(roleId, { permissionIds });
      setRoles((prev) => prev.map((r) => (r.id === roleId ? updated : r)));
      return updated;
    },
    []
  );

  const refreshSelectedRole = useCallback(async (roleId: string): Promise<RoleDetail> => {
    const fresh = await rolesService.getRoleById(roleId);
    setRoles((prev) => prev.map((r) => (r.id === roleId ? fresh : r)));
    return fresh;
  }, []);

  const createPermission = useCallback(
    async (payload: CreatePermissionRequestDto): Promise<PermissionItem> => {
      const created = await rolesService.createPermission(payload);
      setPermissions((prev) => {
        if (moduleFilter && created.module !== moduleFilter) return prev;
        return [...prev, created];
      });
      return created;
    },
    [moduleFilter]
  );

  return {
    roles,
    permissions,
    permissionsByModule,
    selectedRole,
    selectedRoleId,
    setSelectedRoleId,
    moduleFilter,
    setModuleFilter,
    isLoading,
    error,
    reload: () => loadAll(moduleFilter),
    createRole,
    updateRole,
    saveRolePermissions,
    refreshSelectedRole,
    createPermission,
  };
}
