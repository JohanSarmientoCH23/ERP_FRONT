/**
 * Catálogo centralizado de rutas del backend .NET (relativas a VITE_API_URL, que ya incluye /api).
 */
export const ENDPOINTS = {
  auth: {
    bootstrap: '/auth/bootstrap',
    login: '/auth/login',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    changePassword: '/auth/change-password',
    me: '/auth/me',
  },
  users: {
    list: (params?: { companyId?: string; search?: string }) => {
      const searchParams = new URLSearchParams();
      if (params?.companyId) searchParams.set('companyId', params.companyId);
      if (params?.search && params.search.trim()) searchParams.set('search', params.search.trim());
      const query = searchParams.toString();
      return query ? `/users?${query}` : '/users';
    },
    byId: (id: string) => `/users/${id}`,
    create: '/users',
    update: (id: string) => `/users/${id}`,
    assignRoles: (id: string) => `/users/${id}/roles`,
    remove: (id: string) => `/users/${id}`,
  },
  roles: {
    list: '/roles',
    byId: (id: string) => `/roles/${id}`,
    create: '/roles',
    update: (id: string) => `/roles/${id}`,
    assignPermissions: (id: string) => `/roles/${id}/permissions`,
    permissions: (moduleName?: string) => {
      const searchParams = new URLSearchParams();
      if (moduleName && moduleName.trim()) searchParams.set('module', moduleName.trim());
      const query = searchParams.toString();
      return query ? `/roles/permissions?${query}` : '/roles/permissions';
    },
    createPermission: '/roles/permissions',
  },
} as const;
