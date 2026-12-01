import { LogOut, Menu, ShieldCheck } from 'lucide-react';
import { Button } from '../atomos/Button';
import { getInitials } from '../../utils/formatters';

export interface HeaderUserInfo {
  fullName: string;
  email: string;
  roles: string[];
}

export interface TopHeaderProps {
  title: string;
  subtitle?: string;
  user: HeaderUserInfo;
  onOpenMobileMenu: () => void;
  onOpenAccount: () => void;
  onLogout: () => void;
  isLoggingOut?: boolean;
}

export function TopHeader({
  title,
  subtitle,
  user,
  onOpenMobileMenu,
  onOpenAccount,
  onLogout,
  isLoggingOut = false,
}: TopHeaderProps) {
  const primaryRole = user.roles[0] ?? 'USUARIO';

  return (
    <header className="erp-header">
      <div className="erp-header__left">
        <button
          type="button"
          className="erp-icon-btn erp-header__menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Abrir menú de navegación"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="erp-header__title">{title}</h1>
          {subtitle && <p className="erp-header__subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="erp-header__right">
        <button
          type="button"
          className="erp-user-pill"
          onClick={onOpenAccount}
          title="Ver mi perfil y seguridad de sesión"
        >
          <span className="erp-user-pill__avatar">{getInitials(user.fullName)}</span>
          <span className="erp-user-pill__meta">
            <span className="erp-user-pill__name">{user.fullName}</span>
            <span className="erp-user-pill__role">
              <ShieldCheck size={12} aria-hidden="true" />
              {primaryRole}
            </span>
          </span>
        </button>

        <Button
          variant="outline"
          size="sm"
          onClick={onLogout}
          isLoading={isLoggingOut}
          leftIcon={<LogOut size={15} />}
        >
          Salir
        </Button>
      </div>
    </header>
  );
}
