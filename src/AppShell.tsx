import { useEffect, useMemo } from 'react';
import { Shield, ShieldAlert, UserCog, Users } from 'lucide-react';
import { Spinner } from './global/components/atomos/Spinner';
import { EmptyState } from './global/components/moleculas/EmptyState';
import type { NavItemConfig } from './global/components/organismos/SidebarNav';
import { useNavigation, type AppViewKey } from './global/hooks/useNavigation';
import { DashboardLayout } from './global/layouts/DashboardLayout';
import {
  AccountSecurityPage,
  AuthGatewayPage,
  SYSTEM_PERMISSIONS,
  hasPermission,
  useAuth,
} from './modules/auth';
import { RolesPage, UsersPage } from './modules/users';

interface ViewMeta {
  title: string;
  subtitle: string;
}

const VIEW_METADATA: Record<AppViewKey, ViewMeta> = {
  users: {
    title: 'Gestión de Usuarios',
    subtitle: 'Administración de cuentas corporativas, estado de acceso y asignación de perfiles RBAC.',
  },
  roles: {
    title: 'Roles y Permisos RBAC',
    subtitle: 'Configuración de perfiles operativos y matriz granular de permisos por módulo.',
  },
  account: {
    title: 'Mi Cuenta y Seguridad',
    subtitle: 'Estado actual de tu sesión JWT, permisos efectivos y credenciales de acceso.',
  },
};

export function AppShell() {
  const { user, isInitializing, logout, isLoggingOut } = useAuth();
  const { activeView, navigate, resetNavigation } = useNavigation();

  const canReadUsers = hasPermission(user, SYSTEM_PERMISSIONS.USERS_READ);
  const canManageUsers = hasPermission(user, SYSTEM_PERMISSIONS.USERS_MANAGE);
  const canReadRoles = hasPermission(user, SYSTEM_PERMISSIONS.ROLES_READ);
  const canManageRoles = hasPermission(user, SYSTEM_PERMISSIONS.ROLES_MANAGE);

  const navItems = useMemo<NavItemConfig[]>(() => {
    if (!user) return [];
    const items: NavItemConfig[] = [];

    if (canReadUsers) {
      items.push({
        key: 'users',
        label: 'Usuarios',
        description: 'Cuentas y estado',
        icon: <Users size={18} />,
      });
    }

    if (canReadRoles) {
      items.push({
        key: 'roles',
        label: 'Roles y Permisos',
        description: 'Matriz RBAC',
        icon: <Shield size={18} />,
      });
    }

    items.push({
      key: 'account',
      label: 'Mi Cuenta',
      description: 'Perfil y sesiones',
      icon: <UserCog size={18} />,
    });

    return items;
  }, [user, canReadUsers, canReadRoles]);

  // Si la vista guardada no está permitida para el usuario actual, redirigir internamente a la primera vista válida
  useEffect(() => {
    if (!user || navItems.length === 0) return;
    const isAllowed = navItems.some((item) => item.key === activeView);
    if (!isAllowed) {
      navigate(navItems[0].key);
    }
  }, [user, navItems, activeView, navigate]);

  if (isInitializing) {
    return (
      <div className="erp-fullscreen-loader">
        <Spinner size="lg" label="Verificando sesión corporativa en ERP Minero..." />
      </div>
    );
  }

  if (!user) {
    return <AuthGatewayPage />;
  }

  const handleLogout = () => {
    void logout({
      onAfterLogout: () => resetNavigation('users'),
    });
  };

  const currentMeta = VIEW_METADATA[activeView] ?? VIEW_METADATA.account;

  const renderActiveScreen = () => {
    switch (activeView) {
      case 'users':
        if (!canReadUsers) {
          return (
            <EmptyState
              icon={<ShieldAlert size={28} />}
              title="Acceso restringido"
              description="Tu cuenta no posee el permiso users:read para consultar usuarios."
            />
          );
        }
        return (
          <UsersPage
            currentUserId={user.id}
            canManageUsers={canManageUsers}
            canReadRoles={canReadRoles}
          />
        );

      case 'roles':
        if (!canReadRoles) {
          return (
            <EmptyState
              icon={<ShieldAlert size={28} />}
              title="Acceso restringido"
              description="Tu cuenta no posee el permiso roles:read para consultar roles y permisos."
            />
          );
        }
        return <RolesPage canManageRoles={canManageRoles} />;

      case 'account':
      default:
        return <AccountSecurityPage onAfterLogout={() => resetNavigation('users')} />;
    }
  };

  return (
    <DashboardLayout
      navItems={navItems}
      activeView={activeView}
      onSelectView={navigate}
      pageTitle={currentMeta.title}
      pageSubtitle={currentMeta.subtitle}
      user={{
        fullName: user.fullName,
        email: user.email,
        roles: user.roles,
      }}
      onLogout={handleLogout}
      isLoggingOut={isLoggingOut}
    >
      {renderActiveScreen()}
    </DashboardLayout>
  );
}
