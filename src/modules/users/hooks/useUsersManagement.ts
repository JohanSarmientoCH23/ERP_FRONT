import { useCallback, useEffect, useMemo, useState } from 'react';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { RoleDetail, UserRecord, UserStatusFilter } from '../domain/models';
import { rolesService } from '../services/rolesService';
import { usersService } from '../services/usersService';
import type { CreateUserRequestDto, UpdateUserRequestDto } from '../types/api';

export interface UseUsersManagementOptions {
  canReadRoles: boolean;
}

export function useUsersManagement({ canReadRoles }: UseUsersManagementOptions) {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [availableRoles, setAvailableRoles] = useState<RoleDetail[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 280);
    return () => window.clearTimeout(handle);
  }, [searchQuery]);

  const loadUsers = useCallback(async (searchText = debouncedSearch) => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await usersService.list({ search: searchText || undefined });
      setUsers(list);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No se pudo cargar el listado de usuarios.'));
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch]);

  const loadRolesCatalog = useCallback(async () => {
    if (!canReadRoles) return;
    try {
      const roles = await rolesService.listRoles();
      setAvailableRoles(roles);
    } catch {
      // Si el usuario no tiene acceso al catálogo de roles, degradar silenciosamente
    }
  }, [canReadRoles]);

  useEffect(() => {
    void loadUsers(debouncedSearch);
  }, [debouncedSearch, loadUsers]);

  useEffect(() => {
    void loadRolesCatalog();
  }, [loadRolesCatalog]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (statusFilter === 'active' && !u.isActive) return false;
      if (statusFilter === 'inactive' && u.isActive) return false;
      if (roleFilter !== 'all' && !u.roles.some((r) => r.code === roleFilter)) return false;
      return true;
    });
  }, [users, statusFilter, roleFilter]);

  const metrics = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.isActive).length;
    const inactive = total - active;
    const withAdmin = users.filter((u) => u.roles.some((r) => r.code === 'SUPER_ADMIN')).length;
    return { total, active, inactive, withAdmin };
  }, [users]);

  const createUser = useCallback(async (payload: CreateUserRequestDto): Promise<UserRecord> => {
    const created = await usersService.create(payload);
    setUsers((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateUser = useCallback(
    async (id: string, payload: UpdateUserRequestDto): Promise<UserRecord> => {
      const updated = await usersService.update(id, payload);
      setUsers((prev) => prev.map((item) => (item.id === id ? updated : item)));
      return updated;
    },
    []
  );

  const assignUserRoles = useCallback(async (id: string, roleIds: string[]): Promise<UserRecord> => {
    const updated = await usersService.assignRoles(id, { roleIds });
    setUsers((prev) => prev.map((item) => (item.id === id ? updated : item)));
    return updated;
  }, []);

  const deleteUser = useCallback(async (id: string): Promise<void> => {
    await usersService.remove(id);
    setUsers((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const fetchUserDetail = useCallback(async (id: string): Promise<UserRecord> => {
    const fresh = await usersService.getById(id);
    setUsers((prev) => prev.map((item) => (item.id === id ? fresh : item)));
    return fresh;
  }, []);

  return {
    users,
    filteredUsers,
    availableRoles,
    metrics,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    roleFilter,
    setRoleFilter,
    isLoading,
    error,
    reload: () => loadUsers(debouncedSearch),
    createUser,
    updateUser,
    assignUserRoles,
    deleteUser,
    fetchUserDetail,
  };
}
