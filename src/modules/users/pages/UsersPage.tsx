import { useState } from 'react';
import {
  Edit3,
  Eye,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import { Badge } from '../../../global/components/atomos/Badge';
import { Button } from '../../../global/components/atomos/Button';
import { Select } from '../../../global/components/atomos/Select';
import { Spinner } from '../../../global/components/atomos/Spinner';
import { ConfirmDialog } from '../../../global/components/moleculas/ConfirmDialog';
import { EmptyState } from '../../../global/components/moleculas/EmptyState';
import { SearchBar } from '../../../global/components/moleculas/SearchBar';
import { StatCard } from '../../../global/components/moleculas/StatCard';
import { useToast } from '../../../global/hooks/useToast';
import { formatDateTime, getInitials } from '../../../global/utils/formatters';
import { extractApiErrorMessage } from '../../../services/http/types';
import { AssignRolesModal } from '../components/AssignRolesModal';
import { UserDetailModal } from '../components/UserDetailModal';
import { UserFormModal } from '../components/UserFormModal';
import type { UserRecord, UserStatusFilter } from '../domain/models';
import { useUsersManagement } from '../hooks/useUsersManagement';

export interface UsersPageProps {
  currentUserId: string;
  canManageUsers: boolean;
  canReadRoles: boolean;
}

export function UsersPage({ currentUserId, canManageUsers, canReadRoles }: UsersPageProps) {
  const { pushToast } = useToast();
  const {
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
    reload,
    createUser,
    updateUser,
    assignUserRoles,
    deleteUser,
    fetchUserDetail,
  } = useUsersManagement({ canReadRoles });

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [rolesModalUser, setRolesModalUser] = useState<UserRecord | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailUser, setDetailUser] = useState<UserRecord | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deletingUser, setDeletingUser] = useState<UserRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const openEditModal = (user: UserRecord) => {
    setEditingUser(user);
    setFormOpen(true);
  };

  const openInspectModal = async (user: UserRecord) => {
    setDetailUser(user);
    setDetailModalOpen(true);
    setDetailLoading(true);
    try {
      const fresh = await fetchUserDetail(user.id);
      setDetailUser(fresh);
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Error al consultar detalle',
        message: extractApiErrorMessage(err),
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleActiveQuick = async (user: UserRecord) => {
    if (user.id === currentUserId) {
      pushToast({
        tone: 'warning',
        title: 'Acción protegida',
        message: 'No puedes desactivar tu propia cuenta en sesión.',
      });
      return;
    }

    try {
      const nextState = !user.isActive;
      await updateUser(user.id, {
        fullName: user.fullName,
        email: user.email,
        isActive: nextState,
      });
      pushToast({
        tone: 'success',
        title: nextState ? 'Usuario reactivado' : 'Usuario desactivado',
        message: `${user.fullName} ahora está ${nextState ? 'activo' : 'inactivo'}.`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'No se pudo cambiar el estado',
        message: extractApiErrorMessage(err),
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setIsDeleting(true);
    try {
      await deleteUser(deletingUser.id);
      pushToast({
        tone: 'success',
        title: 'Usuario eliminado',
        message: `Se aplicó borrado lógico y revocación de sesión a ${deletingUser.fullName}.`,
      });
      setDeletingUser(null);
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Error al eliminar usuario',
        message: extractApiErrorMessage(err),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const roleFilterOptions = [
    { value: 'all', label: 'Todos los roles' },
    ...availableRoles.map((r) => ({ value: r.code, label: `${r.name} (${r.code})` })),
  ];

  return (
    <div className="erp-stack-lg">
      <div className="erp-stats-grid">
        <StatCard
          label="Total Usuarios"
          value={metrics.total}
          detail="Registrados en tu empresa"
          icon={<Users size={18} />}
          accent
        />
        <StatCard
          label="Cuentas Activas"
          value={metrics.active}
          detail="Con acceso habilitado"
          icon={<UserCheck size={18} />}
        />
        <StatCard
          label="Cuentas Inactivas"
          value={metrics.inactive}
          detail="Sesiones revocadas"
          icon={<UserMinus size={18} />}
        />
        <StatCard
          label="Super Administradores"
          value={metrics.withAdmin}
          detail="Perfil SUPER_ADMIN"
          icon={<Shield size={18} />}
        />
      </div>

      <section className="erp-card erp-stack-md">
        <div className="erp-toolbar">
          <div className="erp-toolbar__filters">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Buscar por nombre o correo (/api/users?search=)..."
              className="erp-toolbar__search"
            />

            <Select
              aria-label="Filtrar por estado"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as UserStatusFilter)}
              options={[
                { value: 'all', label: 'Todos los estados' },
                { value: 'active', label: 'Solo activos' },
                { value: 'inactive', label: 'Solo inactivos' },
              ]}
            />

            {availableRoles.length > 0 && (
              <Select
                aria-label="Filtrar por rol"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                options={roleFilterOptions}
              />
            )}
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

            {canManageUsers && (
              <Button
                variant="primary"
                size="sm"
                onClick={openCreateModal}
                leftIcon={<Plus size={16} />}
              >
                Nuevo Usuario
              </Button>
            )}
          </div>
        </div>

        {error && (
          <div className="erp-alert erp-alert--danger" role="alert">
            {error}
          </div>
        )}

        {isLoading ? (
          <Spinner label="Consultando usuarios en el backend .NET..." />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            icon={<Users size={28} />}
            title="Sin usuarios coincidentes"
            description="No se encontraron usuarios con los criterios actuales de búsqueda o filtrado."
            action={
              canManageUsers ? (
                <Button variant="primary" size="sm" onClick={openCreateModal} leftIcon={<Plus size={15} />}>
                  Crear primer usuario adicional
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Roles RBAC</th>
                  <th>Estado</th>
                  <th>Actualizado</th>
                  <th className="erp-table__right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isSelf = u.id === currentUserId;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="erp-user-cell">
                          <span className="erp-user-cell__avatar">{getInitials(u.fullName)}</span>
                          <div>
                            <div className="erp-user-cell__name">
                              {u.fullName}{' '}
                              {isSelf && <Badge tone="info">Tú</Badge>}
                            </div>
                            <div className="erp-user-cell__email">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="erp-chip-list">
                          {u.roles.length > 0 ? (
                            u.roles.map((r) => (
                              <Badge key={r.id} tone="gold">
                                {r.code}
                              </Badge>
                            ))
                          ) : (
                            <span className="erp-muted">Sin rol</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <Badge tone={u.isActive ? 'success' : 'danger'} dot>
                          {u.isActive ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </td>
                      <td className="erp-tabular erp-muted">{formatDateTime(u.updatedAt)}</td>
                      <td className="erp-table__right">
                        <div className="erp-row-actions">
                          <button
                            type="button"
                            className="erp-icon-btn"
                            title="Ver ficha completa y permisos efectivos"
                            onClick={() => void openInspectModal(u)}
                          >
                            <Eye size={16} />
                          </button>

                          {canManageUsers && (
                            <>
                              <button
                                type="button"
                                className="erp-icon-btn"
                                title="Asignar roles RBAC"
                                onClick={() => setRolesModalUser(u)}
                              >
                                <Shield size={16} />
                              </button>
                              <button
                                type="button"
                                className="erp-icon-btn"
                                title="Editar datos o estado"
                                onClick={() => openEditModal(u)}
                              >
                                <Edit3 size={16} />
                              </button>
                              {!isSelf && (
                                <button
                                  type="button"
                                  className="erp-icon-btn"
                                  title={u.isActive ? 'Desactivar acceso' : 'Reactivar acceso'}
                                  onClick={() => void handleToggleActiveQuick(u)}
                                >
                                  {u.isActive ? <UserMinus size={16} /> : <UserCheck size={16} />}
                                </button>
                              )}
                              {!isSelf && (
                                <button
                                  type="button"
                                  className="erp-icon-btn erp-icon-btn--danger"
                                  title="Eliminar usuario (borrado lógico)"
                                  onClick={() => setDeletingUser(u)}
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <UserFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingUser={editingUser}
        availableRoles={availableRoles}
        currentUserId={currentUserId}
        onCreate={createUser}
        onUpdate={updateUser}
        onSuccessMessage={(title, message) => pushToast({ tone: 'success', title, message })}
      />

      <AssignRolesModal
        isOpen={Boolean(rolesModalUser)}
        onClose={() => setRolesModalUser(null)}
        targetUser={rolesModalUser}
        availableRoles={availableRoles}
        onSaveRoles={assignUserRoles}
        onSuccessMessage={(title, message) => pushToast({ tone: 'success', title, message })}
      />

      <UserDetailModal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        user={detailUser}
        isLoading={detailLoading}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="¿Eliminar usuario?"
        description={
          deletingUser
            ? `Se ejecutará DELETE /api/users/${deletingUser.id} aplicando borrado lógico sobre ${deletingUser.fullName} (${deletingUser.email}) y revocando todas sus sesiones activas.`
            : ''
        }
        confirmLabel="Eliminar usuario"
        isLoading={isDeleting}
      />
    </div>
  );
}
