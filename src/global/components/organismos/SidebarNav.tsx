import React from 'react';
import { Gem } from 'lucide-react';
import type { AppViewKey } from '../../hooks/useNavigation';

export interface NavItemConfig {
  key: AppViewKey;
  label: string;
  description?: string;
  icon: React.ReactNode;
  badge?: string | number;
}

export interface SidebarNavProps {
  items: NavItemConfig[];
  activeView: AppViewKey;
  onSelect: (view: AppViewKey) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function SidebarNav({
  items,
  activeView,
  onSelect,
  isOpenMobile,
  onCloseMobile,
}: SidebarNavProps) {
  return (
    <>
      {isOpenMobile && (
        <div
          className="erp-sidebar-overlay"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside className={`erp-sidebar ${isOpenMobile ? 'erp-sidebar--open' : ''}`.trim()}>
        <div className="erp-sidebar__brand">
          <div className="erp-sidebar__logo" aria-hidden="true">
            <Gem size={20} />
          </div>
          <div>
            <div className="erp-sidebar__brand-title">ERP MINERO</div>
            <div className="erp-sidebar__brand-sub">GoldInvesting Suite</div>
          </div>
        </div>

        <div className="erp-sidebar__section-label">MÓDULOS ACTIVOS</div>

        <nav className="erp-sidebar__nav" aria-label="Navegación principal">
          {items.map((item) => {
            const isActive = item.key === activeView;
            return (
              <button
                key={item.key}
                type="button"
                className={`erp-nav-item ${isActive ? 'erp-nav-item--active' : ''}`.trim()}
                onClick={() => {
                  onSelect(item.key);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="erp-nav-item__icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="erp-nav-item__text">
                  <span className="erp-nav-item__label">{item.label}</span>
                  {item.description && (
                    <span className="erp-nav-item__desc">{item.description}</span>
                  )}
                </span>
                {item.badge !== undefined && (
                  <span className="erp-nav-item__badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="erp-sidebar__footer">
          <div className="erp-sidebar__status">
            <span className="erp-sidebar__status-dot" aria-hidden="true" />
            <span>Fase 1 · Seguridad & RBAC</span>
          </div>
        </div>
      </aside>
    </>
  );
}
