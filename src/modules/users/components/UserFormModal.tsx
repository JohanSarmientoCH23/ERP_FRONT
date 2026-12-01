import React, { useEffect, useState } from 'react';
import { Button } from '../../../global/components/atomos/Button';
import { Input } from '../../../global/components/atomos/Input';
import { Modal } from '../../../global/components/moleculas/Modal';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { RoleDetail, UserRecord } from '../domain/models';
import type { CreateUserRequestDto, UpdateUserRequestDto } from '../types/api';

export interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingUser: UserRecord | null;
  availableRoles: RoleDetail[];
  currentUserId: string;
  onCreate: (payload: CreateUserRequestDto) => Promise<UserRecord>;
  onUpdate: (id: string, payload: UpdateUserRequestDto) => Promise<UserRecord>;
  onSuccessMessage: (title: string, message?: string) => void;
}

export function UserFormModal({
  isOpen,
  onClose,
  editingUser,
  availableRoles,
  currentUserId,
  onCreate,
  onUpdate,
  onSuccessMessage,
}: UserFormModalProps) {
  const isEditing = Boolean(editingUser);
  const isSelf = editingUser?.id === currentUserId;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingUser) {
      setFullName(editingUser.fullName);
      setEmail(editingUser.email);
      setPassword('');
      setIsActive(editingUser.isActive);
      setSelectedRoleIds(editingUser.roles.map((r) => r.id));
    } else {
      setFullName('');
      setEmail('');
      setPassword('');
      setIsActive(true);
      setSelectedRoleIds([]);
    }
  }, [isOpen, editingUser]);

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim()) {
      setError('El nombre completo y el correo electrónico son obligatorios.');
      return;
    }

    if (!isEditing && password.length < 8) {
      setError('La contraseña inicial debe tener al menos 8 caracteres.');
      return;
    }

    setIsSaving(true);
    try {
      if (editingUser) {
        await onUpdate(editingUser.id, {
          fullName: fullName.trim(),
          email: email.trim(),
          isActive,
        });
        onSuccessMessage('Usuario actualizado', `Se guardaron los datos de ${fullName.trim()}.`);
      } else {
        await onCreate({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          roleIds: selectedRoleIds,
        });
        onSuccessMessage('Usuario creado', `Se registró ${email.trim()} en la empresa.`);
      }
      onClose();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No se pudo guardar el usuario.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}
      subtitle={
        isEditing
          ? 'Actualiza nombre, correo corporativo y estado operativo del usuario.'
          : 'Crea una nueva cuenta dentro de tu empresa y asígnale sus roles iniciales.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isSaving}>
            {isEditing ? 'Guardar Cambios' : 'Crear Usuario'}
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

        <Input
          label="Nombre Completo *"
          placeholder="Ej. Carlos Mendoza"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <Input
          label="Correo Corporativo *"
          type="email"
          placeholder="cmendoza@goldinvesting.co"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {!isEditing && (
          <Input
            label="Contraseña Inicial *"
            type="password"
            placeholder="Mínimo 8 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            hint="El usuario podrá cambiarla luego desde Mi Cuenta."
            required
          />
        )}

        {isEditing ? (
          <label className="erp-check-row">
            <input
              type="checkbox"
              checked={isActive}
              disabled={isSelf}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <div>
              <strong>Cuenta activa para iniciar sesión</strong>
              <p>
                {isSelf
                  ? 'No puedes desactivar tu propia cuenta en sesión.'
                  : 'Al desactivar la cuenta, el backend revoca sus tokens de refresco activos.'}
              </p>
            </div>
          </label>
        ) : (
          availableRoles.length > 0 && (
            <div className="erp-stack-sm">
              <span className="erp-field__label">Roles iniciales (opcional)</span>
              <div className="erp-role-picker">
                {availableRoles.map((role) => {
                  const checked = selectedRoleIds.includes(role.id);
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
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )
        )}
      </form>
    </Modal>
  );
}
