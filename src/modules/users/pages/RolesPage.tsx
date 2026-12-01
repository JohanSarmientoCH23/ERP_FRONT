import { useState } from 'react';
import { KeyRound, Plus, RefreshCw, Shield } from 'lucide-react';
import { Badge } from '../../../global/components/atomos/Badge';
import { Button } from '../../../global/components/atomos/Button';
import { Input } from '../../../global/components/atomos/Input';
import { Spinner } from '../../../global/components/atomos/Spinner';
import { EmptyState } from '../../../global/components/moleculas/EmptyState';
import { StatCard } from '../../../global/components/moleculas/StatCard';
import { useToast } from '../../../global/hooks/useToast';
import { PermissionFormModal } from '../components/PermissionFormModal';
import { RoleFormModal } from '../components/RoleFormModal';
import { RolePermissionsPanel } from '../components/RolePermissionsPanel';
import type { RoleDetail } from '../domain/models';
import { useRolesManagement } from '../hooks/useRolesManagement';

export interface RolesPageProps {
  canManageRoles: boolean;
}

export function RolesPage({ canManageRoles }: RolesPageProps) {
  const { pushToast } = useToast();
  const {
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
    reload,
    createRole,
    updateRole,
    saveRolePermissions,
    createPermission,
  } = useRolesManagement();

  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleDetail | null>(null);
  const [permModalOpen, setPermModalOpen] = useState(false);

  const openCreateRole = () => {
    setEditingRole(null);
    setRoleModalOpen(true);
  };

  const openEditRole = (role: RoleDetail) => {
    setEditingRole(role);
    setRoleModalOpen(true);
  };

  return (
    <div className="erp-stack-lg">
      <div className="erp-stats-grid">
        <StatCard
          label="Roles Definidos"
          value={roles.length}
          detail="Perfiles RBAC activos"
          icon={<Shield size={18} />}
          accent
        />
        <StatCard
          label="Permisos en Catálogo"
          value={permissions.length}
          detail={moduleFilter ? `Filtrado por módulo: ${moduleFilter}` : 'Todos los módulos'}
          icon={<KeyRound size={18} />}
        />
        <StatCard
          label="Módulos con Permisos"
          value={permissionsByModule.length}
          detail="Agrupación funcional"
        />
      </div>

      <section className="erp-card">
        <div className="erp-toolbar">
          <div className="erp-toolbar__filters">
            <Input
              placeholder="Filtrar permisos por módulo (ej. security, catalogs)..."
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
            />
          </div>

          <div className="erp-toolbar__actions">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void reload()}
              leftIcon={<RefreshCw size={15} />}
            >
              Actualizar
            </Button>

            {canManageRoles && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPermModalOpen(true)}
                  leftIcon={<KeyRound size={15} />}
                >
                  Nuevo Permiso
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={openCreateRole}
                  leftIcon={<Plus size={16} />}
                >
                  Nuevo Rol
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div className="erp-alert erp-alert--danger" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <Spinner label="Consultando roles y matriz RBAC..." />
      ) : roles.length === 0 ? (
        <EmptyState
          icon={<Shield size={28} />}
          title="No hay roles configurados"
          description="Crea el primer rol para organizar permisos granulares por área operativa."
          action={
            canManageRoles ? (
              <Button variant="primary" size="sm" onClick={openCreateRole} leftIcon={<Plus size={15} />}>
                Crear Rol
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="erp-roles-layout">
          <div className="erp-card erp-roles-list">
            <div className="erp-roles-list__title">Perfiles del Sistema</div>
            {roles.map((role) => {
              const active = role.id === selectedRoleId;
              return (
                <button
                  key={role.id}
                  type="button"
                  className={`erp-role-item ${active ? 'erp-role-item--active' : ''}`.trim()}
                  onClick={() => setSelectedRoleId(role.id)}
                >
                  <div className="erp-role-item__top">
                    <strong>{role.name}</strong>
                    <Badge tone={active ? 'gold' : 'neutral'}>{role.permissions.length}</Badge>
                  </div>
                  <span className="erp-role-item__code erp-mono">{role.code}</span>
                  {role.description && (
                    <span className="erp-role-item__desc">{role.description}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="erp-roles-detail">
            {selectedRole && (
              <RolePermissionsPanel
                role={selectedRole}
                permissionsByModule={permissionsByModule}
                canManageRoles={canManageRoles}
                onEditRoleMeta={openEditRole}
                onSavePermissions={saveRolePermissions}
                onSuccessMessage={(title, message) =>
                  pushToast({ tone: 'success', title, message })
                }
              />
            )}
          </div>
        </div>
      )}

      <RoleFormModal
        isOpen={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        editingRole={editingRole}
        allPermissions={permissions}
        onCreate={createRole}
        onUpdate={updateRole}
        onSuccessMessage={(title, message) => pushToast({ tone: 'success', title, message })}
      />

      <PermissionFormModal
        isOpen={permModalOpen}
        onClose={() => setPermModalOpen(false)}
        onCreate={createPermission}
        onSuccessMessage={(title, message) => pushToast({ tone: 'success', title, message })}
      />
    </div>
  );
}
