import { useState } from 'react';
import { Building2, LogOut, RefreshCw, Shield, UserCheck } from 'lucide-react';
import { Badge } from '../../../global/components/atomos/Badge';
import { Button } from '../../../global/components/atomos/Button';
import { ConfirmDialog } from '../../../global/components/moleculas/ConfirmDialog';
import { useToast } from '../../../global/hooks/useToast';
import { ChangePasswordPanel } from '../components/ChangePasswordPanel';
import { useAuth } from '../hooks/useAuth';

export interface AccountSecurityPageProps {
  onAfterLogout?: () => void;
}

export function AccountSecurityPage({ onAfterLogout }: AccountSecurityPageProps) {
  const { user, refreshProfile, changePassword, logout, isLoggingOut } = useAuth();
  const { pushToast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [confirmRevokeAll, setConfirmRevokeAll] = useState(false);

  if (!user) return null;

  const handleSyncProfile = async () => {
    setIsRefreshing(true);
    try {
      await refreshProfile();
      pushToast({
        tone: 'success',
        title: 'Perfil sincronizado',
        message: 'Se consultó /api/auth/me con tus roles y permisos vigentes.',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="erp-stack-lg">
      <section className="erp-card">
        <div className="erp-card__header">
          <div>
            <h2 className="erp-card__title">Identidad y Permisos Efectivos</h2>
            <p className="erp-card__subtitle">
              Información verificada en tiempo real desde <code>GET /api/auth/me</code>.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSyncProfile}
            isLoading={isRefreshing}
            leftIcon={<RefreshCw size={15} />}
          >
            Sincronizar /me
          </Button>
        </div>

        <div className="erp-profile-grid">
          <div className="erp-info-tile">
            <span className="erp-info-tile__label">
              <UserCheck size={14} /> Usuario Activo
            </span>
            <strong className="erp-info-tile__value">{user.fullName}</strong>
            <span className="erp-info-tile__sub">{user.email}</span>
          </div>

          <div className="erp-info-tile">
            <span className="erp-info-tile__label">
              <Building2 size={14} /> ID Empresa (Tenant)
            </span>
            <strong className="erp-info-tile__value erp-mono">{user.companyId}</strong>
            <span className="erp-info-tile__sub">
              Estado:{' '}
              <Badge tone={user.isActive ? 'success' : 'danger'} dot>
                {user.isActive ? 'Cuenta Activa' : 'Inactiva'}
              </Badge>
            </span>
          </div>
        </div>

        <div className="erp-divider" />

        <div className="erp-grid-2">
          <div>
            <h3 className="erp-section-subtitle">
              <Shield size={15} /> Roles Asignados ({user.roles.length})
            </h3>
            <div className="erp-chip-list">
              {user.roles.length > 0 ? (
                user.roles.map((role) => (
                  <Badge key={role} tone="gold">
                    {role}
                  </Badge>
                ))
              ) : (
                <span className="erp-muted">Sin roles asignados</span>
              )}
            </div>
          </div>

          <div>
            <h3 className="erp-section-subtitle">Permisos RBAC ({user.permissions.length})</h3>
            <div className="erp-chip-list">
              {user.permissions.length > 0 ? (
                user.permissions.map((perm) => (
                  <Badge key={perm} tone="neutral" className="erp-mono">
                    {perm}
                  </Badge>
                ))
              ) : (
                <span className="erp-muted">Sin permisos explícitos</span>
              )}
            </div>
          </div>
        </div>
      </section>

      <ChangePasswordPanel onChangePassword={changePassword} />

      <section className="erp-card erp-card--danger-zone">
        <div className="erp-card__header">
          <div>
            <h2 className="erp-card__title">Control global de sesiones</h2>
            <p className="erp-card__subtitle">
              Revoca todos los tokens de refresco asociados a tu usuario en cualquier dispositivo o navegador abierto.
            </p>
          </div>
          <Button
            variant="danger"
            onClick={() => setConfirmRevokeAll(true)}
            leftIcon={<LogOut size={16} />}
          >
            Cerrar todas las sesiones
          </Button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={confirmRevokeAll}
        onClose={() => setConfirmRevokeAll(false)}
        onConfirm={() => {
          setConfirmRevokeAll(false);
          void logout({ revokeAllSessions: true, onAfterLogout });
        }}
        title="¿Revocar todas las sesiones activas?"
        description="Se ejecutará POST /api/auth/logout con revokeAllSessions=true, cerrando tanto la sesión actual como cualquier otra pestaña o dispositivo conectado."
        confirmLabel="Revocar y salir"
        isLoading={isLoggingOut}
      />
    </div>
  );
}
