import { Badge } from '../../../global/components/atomos/Badge';
import { Button } from '../../../global/components/atomos/Button';
import { Spinner } from '../../../global/components/atomos/Spinner';
import { Modal } from '../../../global/components/moleculas/Modal';
import { formatDateTime } from '../../../global/utils/formatters';
import type { UserRecord } from '../domain/models';

export interface UserDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserRecord | null;
  isLoading: boolean;
}

export function UserDetailModal({ isOpen, onClose, user, isLoading }: UserDetailModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user ? user.fullName : 'Detalle de Usuario'}
      subtitle={user ? user.email : 'Consultando GET /api/users/{id}...'}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      {isLoading || !user ? (
        <Spinner label="Cargando ficha completa del usuario..." />
      ) : (
        <div className="erp-stack-md">
          <div className="erp-grid-2">
            <div className="erp-info-tile">
              <span className="erp-info-tile__label">ID Usuario</span>
              <strong className="erp-info-tile__value erp-mono">{user.id}</strong>
            </div>
            <div className="erp-info-tile">
              <span className="erp-info-tile__label">Estado Operativo</span>
              <div>
                <Badge tone={user.isActive ? 'success' : 'danger'} dot>
                  {user.isActive ? 'Activo' : 'Inactivo'}
                </Badge>
              </div>
            </div>
          </div>

          <div className="erp-grid-2">
            <div className="erp-info-tile">
              <span className="erp-info-tile__label">Fecha Creación</span>
              <strong className="erp-info-tile__value">{formatDateTime(user.createdAt)}</strong>
            </div>
            <div className="erp-info-tile">
              <span className="erp-info-tile__label">Última Actualización</span>
              <strong className="erp-info-tile__value">{formatDateTime(user.updatedAt)}</strong>
            </div>
          </div>

          <div>
            <h4 className="erp-section-subtitle">Roles Asignados ({user.roles.length})</h4>
            <div className="erp-chip-list">
              {user.roles.length > 0 ? (
                user.roles.map((r) => (
                  <Badge key={r.id} tone="gold">
                    {r.name} ({r.code})
                  </Badge>
                ))
              ) : (
                <span className="erp-muted">Ningún rol asignado</span>
              )}
            </div>
          </div>

          <div>
            <h4 className="erp-section-subtitle">
              Permisos Efectivos Resueltos ({user.permissions.length})
            </h4>
            <div className="erp-chip-list">
              {user.permissions.length > 0 ? (
                user.permissions.map((perm) => (
                  <Badge key={perm} tone="neutral" className="erp-mono">
                    {perm}
                  </Badge>
                ))
              ) : (
                <span className="erp-muted">Sin permisos efectivos</span>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
