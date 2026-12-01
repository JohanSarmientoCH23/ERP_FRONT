import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../services/http/apiClient';
import { tokenStorage } from '../services/http/tokenStorage';
import { ApiClientError } from '../services/http/types';

describe('apiClient — Transporte HTTP, renovación 401 y errores normalizados', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('adjunta Authorization Bearer y ante un 401 renueva una sola vez y reintenta', async () => {
    tokenStorage.setSession({
      accessToken: 'expired-access-token',
      accessTokenExpiresAt: '2026-12-01T00:00:00Z',
      refreshToken: 'valid-refresh-token',
      refreshTokenExpiresAt: '2026-12-08T00:00:00Z',
    });

    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementationOnce(async (_input, init) => {
        const headers = init?.headers as Record<string, string>;
        expect(headers.Authorization).toBe('Bearer expired-access-token');
        return new Response(JSON.stringify({ title: 'Unauthorized', status: 401 }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      })
      .mockImplementationOnce(async (input) => {
        expect(String(input)).toContain('/auth/refresh');
        return new Response(
          JSON.stringify({
            accessToken: 'fresh-access-token',
            accessTokenExpiresAt: '2026-12-01T02:00:00Z',
            refreshToken: 'rotated-refresh-token',
            refreshTokenExpiresAt: '2026-12-08T02:00:00Z',
            user: {
              id: 'u1',
              companyId: 'c1',
              email: 'admin@goldinvesting.co',
              fullName: 'Admin',
              isActive: true,
              roles: ['SUPER_ADMIN'],
              permissions: [],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      })
      .mockImplementationOnce(async (_input, init) => {
        const headers = init?.headers as Record<string, string>;
        expect(headers.Authorization).toBe('Bearer fresh-access-token');
        return new Response(JSON.stringify([{ id: 'u1', email: 'admin@goldinvesting.co' }]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      });

    const result = await apiClient.get<Array<{ id: string }>>('/users');
    expect(result).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(tokenStorage.getAccessToken()).toBe('fresh-access-token');
    expect(tokenStorage.getRefreshToken()).toBe('rotated-refresh-token');
  });

  it('normaliza ProblemDetails de .NET en error.response.data.message', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          title: 'Conflict',
          status: 409,
          detail: "Email 'dup@gold.co' is already registered.",
          code: 'user.email_already_exists',
        }),
        { status: 409, headers: { 'Content-Type': 'application/json' } }
      )
    );

    await expect(apiClient.post('/users', { email: 'dup@gold.co' })).rejects.toMatchObject({
      status: 409,
      code: 'user.email_already_exists',
      response: {
        status: 409,
        data: {
          message: 'Ya existe un usuario registrado con ese correo electrónico.',
        },
      },
    } satisfies Partial<ApiClientError>);
  });
});
