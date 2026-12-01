import { useEffect, useMemo, useState } from 'react';
import { CheckSquare, Edit3, Save } from 'lucide-react';
import { Badge } from '../../../global/components/atomos/Badge';
import { Button } from '../../../global/components/atomos/Button';
import { formatModuleLabel } from '../../../global/utils/formatters';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { PermissionItem, RoleDetail } from '../domain/models';

export interface RolePermissionsPanelProps {
  role: RoleDetail;
  permissionsByModule: Array<[string, PermissionItem[]]>;
  canManageRoles: boolean;
  onEditRoleMeta: (role: RoleDetail) => void;
  onSavePermissions: (roleId: string, permissionIds: string[]) => Promise<RoleDetail>;
  onSuccessMessage: (title: string, message?: string) => void;
}

export function RolePermissionsPanel({
  role,
  permissionsByModule,
  canManageRoles,
  onEditRoleMeta,
  onSavePermissions,
  onSuccessMessage,
}: RolePermissionsPanelProps) {
  const [draftIds, setDraftIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setDraftIds(role.permissions.map((p) => p.id));
  }, [role]);

  const hasChanges = useMemo(() => {
    const currentSet = new Set(role.permissions.map((p) => p.id));
    if (currentSet.size !== draftIds.length) return true;
    return draftIds.some((id) => !currentSet.has(id));
  }, [role.permissions, draftIds]);

  const togglePermission = (permId: string) => {
    if (!canManageRoles) return;
    setDraftIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  const toggleAllInModule = (items: PermissionItem[]) => {
    if (!canManageRoles) return;
    const moduleIds = items.map((i) => i.id);
    const allChecked = moduleIds.every((id) => draftIds.includes(id));
    if (allChecked) {
      setDraftIds((prev) => prev.filter((id) => !moduleIds.includes(id)));
    } else {
      setDraftIds((prev) => Array.from(new Set([...prev, ...moduleIds])));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      await onSavePermissions(role.id, draftIds);
      onSuccessMessage(
        'Matriz RBAC guardada',
        `Se asignaron ${draftIds.length} permiso(s) al rol ${role.code}.`
      );
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No fue posible actualizar los permisos del rol.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="erp-card erp-stack-md">
      <div className="erp-card__header">
        <div>
          <div className="erp-row-gap-sm">
            <h2 className="erp-card__title">{role.name}</h2>
            <Badge tone="gold" className="erp-mono">
              {role.code}
            </Badge>
          </div>
          <p className="erp-card__subtitle">
            {role.description || 'Sin descripción registrada para este rol.'}
          </p>
        </div>

        {canManageRoles && (
          <div className="erp-row-gap-sm">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onEditRoleMeta(role)}
              leftIcon={<Edit3 size={14} />}
            >
              Editar Rol
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!hasChanges}
              isLoading={isSaving}
              onClick={handleSave}
              leftIcon={<Save size={14} />}
            >
              Guardar Permisos ({draftIds.length})
            </Button>
          </div>
        )}
      </div>

      {error && (
        <div className="erp-alert erp-alert--danger" role="alert">
          {error}
        </div>
      )}

      <div className="erp-stack-md">
        {permissionsByModule.length === 0 ? (
          <p className="erp-muted">No se encontraron permisos para el filtro de módulo actual.</p>
        ) : (
          permissionsByModule.map(([moduleCode, items]) => {
            const selectedCount = items.filter((i) => draftIds.includes(i.id)).length;
            return (
              <div key={moduleCode} className="erp-perm-group">
                <div className="erp-perm-group__header">
                  <div>
                    <strong>{formatModuleLabel(moduleCode)}</strong>
                    <span className="erp-perm-group__count">
                      {selectedCount}/{items.length} activos
                    </span>
                  </div>
                  {canManageRoles && (
                    <button
                      type="button"
                      className="erp-link-btn"
                      onClick={() => toggleAllInModule(items)}
                    >
                      <CheckSquare size={13} /> Alternar grupo
                    </button>
                  )}
                </div>

                <div className="erp-perm-grid">
                  {items.map((perm) => {
                    const checked = draftIds.includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        className={`erp-perm-card ${checked ? 'erp-perm-card--checked' : ''} ${
                          !canManageRoles ? 'erp-perm-card--readonly' : ''
                        }`.trim()}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!canManageRoles}
                          onChange={() => togglePermission(perm.id)}
                        />
                        <div>
                          <div className="erp-perm-card__code erp-mono">{perm.code}</div>
                          {perm.description && (
                            <div className="erp-perm-card__desc">{perm.description}</div>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
