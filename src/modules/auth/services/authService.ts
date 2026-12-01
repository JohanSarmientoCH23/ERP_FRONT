import { ENDPOINTS } from '../../../services/endpoints';
import { apiClient } from '../../../services/http/apiClient';
import { tokenStorage } from '../../../services/http/tokenStorage';
import {
  mapAuthTokensDto,
  mapCurrentUserDto,
  type AuthenticatedUser,
  type AuthSessionResult,
} from '../domain/session';
import type {
  AuthTokensResponseDto,
  BootstrapAdminRequestDto,
  ChangePasswordRequestDto,
  CurrentUserResponseDto,
  LoginRequestDto,
} from '../types/api';

function persistTokens(session: AuthSessionResult): void {
  tokenStorage.setSession({
    accessToken: session.accessToken,
    accessTokenExpiresAt: session.accessTokenExpiresAt,
    refreshToken: session.refreshToken,
    refreshTokenExpiresAt: session.refreshTokenExpiresAt,
  });
}

export const authService = {
  async login(payload: LoginRequestDto): Promise<AuthSessionResult> {
    const dto = await apiClient.post<AuthTokensResponseDto>(ENDPOINTS.auth.login, payload, {
      skipAuth: true,
    });
    const session = mapAuthTokensDto(dto);
    persistTokens(session);
    return session;
  },

  async bootstrapAdmin(payload: BootstrapAdminRequestDto): Promise<AuthSessionResult> {
    const dto = await apiClient.post<AuthTokensResponseDto>(ENDPOINTS.auth.bootstrap, payload, {
      skipAuth: true,
    });
    const session = mapAuthTokensDto(dto);
    persistTokens(session);
    return session;
  },

  async refresh(): Promise<AuthSessionResult> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No existe un refresh token almacenado.');
    }
    const dto = await apiClient.post<AuthTokensResponseDto>(
      ENDPOINTS.auth.refresh,
      { refreshToken },
      { skipAuth: true }
    );
    const session = mapAuthTokensDto(dto);
    persistTokens(session);
    return session;
  },

  async getCurrentUser(): Promise<AuthenticatedUser> {
    const dto = await apiClient.get<CurrentUserResponseDto>(ENDPOINTS.auth.me);
    return mapCurrentUserDto(dto);
  },

  async logout(revokeAllSessions = false): Promise<void> {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (tokenStorage.getAccessToken()) {
        await apiClient.post<void>(ENDPOINTS.auth.logout, {
          refreshToken,
          revokeAllSessions,
        });
      }
    } finally {
      tokenStorage.clearSession();
    }
  },

  async changePassword(payload: ChangePasswordRequestDto): Promise<void> {
    await apiClient.post<void>(ENDPOINTS.auth.changePassword, payload);
  },
};
