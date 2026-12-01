import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppShell } from '../AppShell';
import { ToastContainer } from '../global/components/organismos/ToastContainer';
import { ACTIVE_VIEW_STORAGE_KEY, NavigationProvider } from '../global/hooks/useNavigation';
import { ToastProvider } from '../global/hooks/useToast';
import { AuthProvider } from '../modules/auth';

function renderApp() {
  return render(
    <ToastProvider>
      <NavigationProvider defaultView="users">
        <AuthProvider>
          <AppShell />
          <ToastContainer />
        </AuthProvider>
      </NavigationProvider>
    </ToastProvider>
  );
}

describe('Flujo integrado Auth + AppShell + Users/Roles', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('inicia sesión contra /auth/login, muestra Usuarios y navega internamente a Roles y Permisos', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);

      if (url.endsWith('/auth/login')) {
        return new Response(
          JSON.stringify({
            accessToken: 'jwt-token',
            accessTokenExpiresAt: '2026-12-02T00:00:00Z',
            refreshToken: 'refresh-token',
            refreshTokenExpiresAt: '2026-12-09T00:00:00Z',
            user: {
              id: '11111111-1111-1111-1111-111111111111',
              companyId: '22222222-2222-2222-2222-222222222222',
              email: 'admin@goldinvesting.co',
              fullName: 'Sebastián Admin',
              isActive: true,
              roles: ['SUPER_ADMIN'],
              permissions: ['users:read', 'users:manage', 'roles:read', 'roles:manage'],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.includes('/users')) {
        return new Response(
          JSON.stringify([
            {
              id: '11111111-1111-1111-1111-111111111111',
              companyId: '22222222-2222-2222-2222-222222222222',
              email: 'admin@goldinvesting.co',
              fullName: 'Sebastián Admin',
              isActive: true,
              createdAt: '2026-12-01T10:00:00Z',
              updatedAt: '2026-12-01T10:00:00Z',
              roles: [
                {
                  id: 'r-admin',
                  code: 'SUPER_ADMIN',
                  name: 'Super Administrador',
                  description: 'Acceso total',
                },
              ],
              permissions: ['users:read', 'users:manage', 'roles:read', 'roles:manage'],
            },
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.includes('/roles/permissions')) {
        return new Response(
          JSON.stringify([
            {
              id: 'p-1',
              code: 'users:read',
              module: 'security',
              description: 'Leer usuarios',
            },
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.endsWith('/roles')) {
        return new Response(
          JSON.stringify([
            {
              id: 'r-admin',
              code: 'SUPER_ADMIN',
              name: 'Super Administrador',
              description: 'Acceso total',
              permissions: [
                {
                  id: 'p-1',
                  code: 'users:read',
                  module: 'security',
                  description: 'Leer usuarios',
                },
              ],
            },
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.endsWith('/auth/logout')) {
        return new Response(null, { status: 204 });
      }

      return new Response(JSON.stringify({}), { status: 200 });
    });

    renderApp();

    expect(screen.getByRole('heading', { name: /ERP Minero/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
      target: { value: 'admin@goldinvesting.co' },
    });
    fireEvent.change(screen.getByLabelText(/^Contraseña$/i), {
      target: { value: 'Admin12345!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Iniciar Sesión/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Gestión de Usuarios/i })).toBeInTheDocument();
    });

    expect(await screen.findByText('admin@goldinvesting.co')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Roles y Permisos/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Roles y Permisos RBAC/i })).toBeInTheDocument();
    });
    expect(window.localStorage.getItem(ACTIVE_VIEW_STORAGE_KEY)).toBe('roles');

    fireEvent.click(screen.getByRole('button', { name: /Salir/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /ERP Minero/i })).toBeInTheDocument();
    });
    expect(window.localStorage.getItem(ACTIVE_VIEW_STORAGE_KEY)).toBeNull();
  });
});
