import { useEffect, useState } from 'react';
import { Button } from '../../../global/components/atomos/Button';
import { Modal } from '../../../global/components/moleculas/Modal';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { RoleDetail, UserRecord } from '../domain/models';

export interface AssignRolesModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser: UserRecord | null;
  availableRoles: RoleDetail[];
  onSaveRoles: (userId: string, roleIds: string[]) => Promise<UserRecord>;
  onSuccessMessage: (title: string, message?: string) => void;
}

export function AssignRolesModal({
  isOpen,
  onClose,
  targetUser,
  availableRoles,
  onSaveRoles,
  onSuccessMessage,
}: AssignRolesModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !targetUser) return;
    setError(null);
    setSelectedIds(targetUser.roles.map((r) => r.id));
  }, [isOpen, targetUser]);

  if (!targetUser) return null;

  const toggleRole = (roleId: string) => {
    setSelectedIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      await onSaveRoles(targetUser.id, selectedIds);
      onSuccessMessage(
        'Roles actualizados',
        `Se actualizaron los perfiles RBAC de ${targetUser.fullName}.`
      );
      onClose();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No se pudieron actualizar los roles del usuario.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Asignar Roles — ${targetUser.fullName}`}
      subtitle={`PUT /api/users/${targetUser.id.slice(0, 8)}…/roles`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
            Guardar Roles ({selectedIds.length})
          </Button>
        </>
      }
    >
      <div className="erp-stack-md">
        {error && (
          <div className="erp-alert erp-alert--danger" role="alert">
            {error}
          </div>
        )}

        {availableRoles.length === 0 ? (
          <p className="erp-muted">
            No hay roles cargados o tu perfil no cuenta con el permiso <code>roles:read</code>.
          </p>
        ) : (
          <div className="erp-role-picker">
            {availableRoles.map((role) => {
              const checked = selectedIds.includes(role.id);
              return (
                <label
                  key={role.id}
                  className={`erp-role-option ${checked ? 'erp-role-option--selected' : ''}`.trim()}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRole(role.id)}
                  />
                  <div>
                    <div className="erp-role-option__head">
                      <strong>{role.name}</strong>
                      <span className="erp-mono">{role.code}</span>
                    </div>
                    {role.description && <p>{role.description}</p>}
                    <small className="erp-muted">
                      {role.permissions.length} permiso(s) incluido(s)
                    </small>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
