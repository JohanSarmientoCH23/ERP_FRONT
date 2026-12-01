import React, { useState } from 'react';
import { SidebarNav, type NavItemConfig } from '../components/organismos/SidebarNav';
import { TopHeader, type HeaderUserInfo } from '../components/organismos/TopHeader';
import type { AppViewKey } from '../hooks/useNavigation';

export interface DashboardLayoutProps {
  navItems: NavItemConfig[];
  activeView: AppViewKey;
  onSelectView: (view: AppViewKey) => void;
  pageTitle: string;
  pageSubtitle?: string;
  user: HeaderUserInfo;
  onLogout: () => void;
  isLoggingOut?: boolean;
  children: React.ReactNode;
}

export function DashboardLayout({
  navItems,
  activeView,
  onSelectView,
  pageTitle,
  pageSubtitle,
  user,
  onLogout,
  isLoggingOut,
  children,
}: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="erp-shell">
      <SidebarNav
        items={navItems}
        activeView={activeView}
        onSelect={onSelectView}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="erp-shell__workspace">
        <TopHeader
          title={pageTitle}
          subtitle={pageSubtitle}
          user={user}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenAccount={() => onSelectView('account')}
          onLogout={onLogout}
          isLoggingOut={isLoggingOut}
        />

        <main className="erp-shell__main">{children}</main>
      </div>
    </div>
  );
}
