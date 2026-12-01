import React, { useEffect, useState } from 'react';
import { Button } from '../../../global/components/atomos/Button';
import { Input } from '../../../global/components/atomos/Input';
import { Modal } from '../../../global/components/moleculas/Modal';
import { extractApiErrorMessage } from '../../../services/http/types';
import type { PermissionItem } from '../domain/models';
import type { CreatePermissionRequestDto } from '../types/api';

export interface PermissionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: CreatePermissionRequestDto) => Promise<PermissionItem>;
  onSuccessMessage: (title: string, message?: string) => void;
}

export function PermissionFormModal({
  isOpen,
  onClose,
  onCreate,
  onSuccessMessage,
}: PermissionFormModalProps) {
  const [code, setCode] = useState('');
  const [moduleName, setModuleName] = useState('operations');
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setCode('');
    setModuleName('operations');
    setDescription('');
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedCode = code.trim().toLowerCase();
    const normalizedModule = moduleName.trim().toLowerCase();

    if (!normalizedCode || !normalizedModule) {
      setError('El código del permiso y el módulo son obligatorios.');
      return;
    }

    if (!/^[a-z0-9:_-]+$/.test(normalizedCode)) {
      setError('El código debe usar minúsculas, números, dos puntos o guiones (ej. lots:approve).');
      return;
    }

    if (!/^[a-z0-9_-]+$/.test(normalizedModule)) {
      setError('El módulo debe usar minúsculas, números o guiones (ej. operations).');
      return;
    }

    setIsSaving(true);
    try {
      const created = await onCreate({
        code: normalizedCode,
        module: normalizedModule,
        description: description.trim() || null,
      });
      onSuccessMessage('Permiso registrado', `Se agregó ${created.code} al catálogo RBAC.`);
      onClose();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'No se pudo registrar el permiso.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrar Permiso en Catálogo"
      subtitle="POST /api/roles/permissions — Define una nueva llave granular para el control RBAC."
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={isSaving}>
            Crear Permiso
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
          label="Código del Permiso *"
          placeholder="lots:read"
          value={code}
          onChange={(e) => setCode(e.target.value.toLowerCase())}
          hint="Formato recomendado: recurso:accion (minúsculas)."
          required
        />

        <Input
          label="Módulo *"
          placeholder="operations"
          value={moduleName}
          onChange={(e) => setModuleName(e.target.value.toLowerCase())}
          hint="Ej: security, catalogs, operations, laboratory, treasury."
          required
        />

        <Input
          label="Descripción"
          placeholder="Permite consultar lotes de mineral aurífero"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </form>
    </Modal>
  );
}
