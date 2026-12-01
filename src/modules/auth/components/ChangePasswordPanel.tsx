import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Button } from '../../../global/components/atomos/Button';
import { Input } from '../../../global/components/atomos/Input';
import { useToast } from '../../../global/hooks/useToast';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { ChangePasswordRequestDto } from '../types/api';

export interface ChangePasswordPanelProps {
  onChangePassword: (payload: ChangePasswordRequestDto) => Promise<void>;
}

export function ChangePasswordPanel({ onChangePassword }: ChangePasswordPanelProps) {
  const { pushToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword || !newPassword) {
      setError('Debes ingresar tu contraseña actual y la nueva contraseña.');
      return;
    }

    if (newPassword.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (newPassword === currentPassword) {
      setError('La nueva contraseña debe ser diferente a la contraseña actual.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('La confirmación no coincide con la nueva contraseña.');
      return;
    }

    setIsSaving(true);
    try {
      await onChangePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      pushToast({
        tone: 'success',
        title: 'Contraseña actualizada',
        message: 'Se actualizó tu clave y se revocaron los tokens de refresco anteriores.',
      });
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No se pudo actualizar la contraseña.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="erp-card">
      <div className="erp-card__header">
        <div>
          <h2 className="erp-card__title">Actualizar Contraseña</h2>
          <p className="erp-card__subtitle">
            Al cambiar la clave, el backend revoca automáticamente todas las sesiones de refresco activas.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="erp-stack-md" noValidate>
        {error && (
          <div className="erp-alert erp-alert--danger" role="alert">
            {error}
          </div>
        )}

        <Input
          label="Contraseña Actual"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />

        <div className="erp-grid-2">
          <Input
            label="Nueva Contraseña"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            hint="Mínimo 8 caracteres, distinta a la actual."
            required
          />
          <Input
            label="Confirmar Nueva Contraseña"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        <div className="erp-row-end">
          <Button
            type="submit"
            variant="primary"
            isLoading={isSaving}
            leftIcon={<KeyRound size={16} />}
          >
            Guardar Nueva Contraseña
          </Button>
        </div>
      </form>
    </section>
  );
}
