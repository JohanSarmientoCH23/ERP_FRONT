import React, { useEffect, useState } from 'react';
import { Button } from '../../../global/components/atomos/Button';
import { Input } from '../../../global/components/atomos/Input';
import { Modal } from '../../../global/components/moleculas/Modal';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { PermissionItem, RoleDetail } from '../domain/models';
import type { CreateRoleRequestDto, UpdateRoleRequestDto } from '../types/api';

export interface RoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingRole: RoleDetail | null;
  allPermissions: PermissionItem[];
  onCreate: (payload: CreateRoleRequestDto) => Promise<RoleDetail>;
  onUpdate: (id: string, payload: UpdateRoleRequestDto) => Promise<RoleDetail>;
  onSuccessMessage: (title: string, message?: string) => void;
}

export function RoleFormModal({
  isOpen,
  onClose,
  editingRole,
  allPermissions,
  onCreate,
  onUpdate,
  onSuccessMessage,
}: RoleFormModalProps) {
  const isEditing = Boolean(editingRole);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPermIds, setSelectedPermIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingRole) {
      setCode(editingRole.code);
      setName(editingRole.name);
      setDescription(editingRole.description);
      setSelectedPermIds(editingRole.permissions.map((p) => p.id));
    } else {
      setCode('');
      setName('');
      setDescription('');
      setSelectedPermIds([]);
    }
  }, [isOpen, editingRole]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || (!isEditing && !code.trim())) {
      setError('El código y nombre del rol son obligatorios.');
      return;
    }

    if (!isEditing && !/^[A-Za-z0-9_]+$/.test(code.trim())) {
      setError('El código del rol solo admite letras, números y guion bajo (ej. LAB_SUPERVISOR).');
      return;
    }

    setIsSaving(true);
    try {
      if (editingRole) {
        await onUpdate(editingRole.id, {
          name: name.trim(),
          description: description.trim() || null,
        });
        onSuccessMessage('Rol actualizado', `Se actualizó el rol ${editingRole.code}.`);
      } else {
        const created = await onCreate({
          code: code.trim().toUpperCase(),
          name: name.trim(),
          description: description.trim() || null,
          permissionIds: selectedPermIds,
        });
        onSuccessMessage('Rol creado', `Se creó el rol ${created.code} correctamente.`);
      }
      onClose();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No se pudo guardar el rol.'));
    } finally {
      setIsSaving(false);
    }
  };

  const togglePerm = (permId: string) => {
    setSelectedPermIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Editar Rol — ${editingRole?.code}` : 'Crear Nuevo Rol RBAC'}
      subtitle={
        isEditing
          ? 'Actualiza el nombre visible y la descripción operativa del rol.'
          : 'Define un nuevo perfil de acceso empresarial (ej. GM, OPERATIONS, LAB, TREASURY).'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isSaving}>
            {isEditing ? 'Guardar Cambios' : 'Crear Rol'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="erp-stack-md" noValidate>
        {error && (
          <div className="erp-alert erp-alert--danger" role="alert">
            {error}
          </div>
        )}

        <div className="erp-grid-2">
          <Input
            label="Código Técnico *"
            placeholder="OPERATIONS"
            value={code}
            disabled={isEditing}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            hint="Alfanumérico y guion bajo."
            required
          />
          <Input
            label="Nombre del Rol *"
            placeholder="Jefe de Operaciones Mineras"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <Input
          label="Descripción"
          placeholder="Alcance operativo y responsabilidades de este perfil"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {!isEditing && allPermissions.length > 0 && (
          <div className="erp-stack-sm">
            <span className="erp-field__label">
              Permisos iniciales ({selectedPermIds.length} seleccionados)
            </span>
            <div className="erp-perm-mini-grid">
              {allPermissions.map((perm) => {
                const checked = selectedPermIds.includes(perm.id);
                return (
                  <label
                    key={perm.id}
                    className={`erp-perm-check ${checked ? 'erp-perm-check--active' : ''}`.trim()}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePerm(perm.id)}
                    />
                    <span className="erp-mono">{perm.code}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
