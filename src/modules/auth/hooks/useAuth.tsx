import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { tokenStorage } from '../../../services/http/tokenStorage';
import type { AuthenticatedUser } from '../domain/session';
import { authService } from '../services/authService';
import type {
  BootstrapAdminRequestDto,
  ChangePasswordRequestDto,
  LoginRequestDto,
} from '../types/api';

export interface AuthContextValue {
  user: AuthenticatedUser | null;
  isInitializing: boolean;
  isLoggingOut: boolean;
  expiredNotice: string | null;
  clearExpiredNotice: () => void;
  login: (payload: LoginRequestDto) => Promise<AuthenticatedUser>;
  bootstrapAdmin: (payload: BootstrapAdminRequestDto) => Promise<AuthenticatedUser>;
  logout: (options?: { revokeAllSessions?: boolean; onAfterLogout?: () => void }) => Promise<void>;
  refreshProfile: () => Promise<AuthenticatedUser | null>;
  changePassword: (payload: ChangePasswordRequestDto) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(() => Boolean(tokenStorage.getAccessToken()));
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [expiredNotice, setExpiredNotice] = useState<string | null>(() => tokenStorage.consumeExpiredNotice());

  const clearExpiredNotice = useCallback(() => {
    setExpiredNotice(null);
  }, []);

  const refreshProfile = useCallback(async (): Promise<AuthenticatedUser | null> => {
    if (!tokenStorage.getAccessToken()) {
      setUser(null);
      return null;
    }
    try {
      const current = await authService.getCurrentUser();
      setUser(current);
      return current;
    } catch {
      if (!tokenStorage.getAccessToken()) {
        setUser(null);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const stored = tokenStorage.getAccessToken();
    if (!stored) {
      setIsInitializing(false);
      return;
    }

    authService
      .getCurrentUser()
      .then((me) => {
        if (active) setUser(me);
      })
      .catch(() => {
        if (active) {
          tokenStorage.clearSession();
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const unsubExpired = tokenStorage.onSessionExpired(() => {
      setUser(null);
      const notice =
        tokenStorage.consumeExpiredNotice() ??
        'Tu sesión ha expirado. Inicia sesión nuevamente para continuar.';
      setExpiredNotice(notice);
    });

    const unsubStorage = tokenStorage.onTokenChange(() => {
      if (!tokenStorage.getAccessToken()) {
        setUser(null);
      }
    });

    return () => {
      unsubExpired();
      unsubStorage();
    };
  }, []);

  const login = useCallback(async (payload: LoginRequestDto): Promise<AuthenticatedUser> => {
    setExpiredNotice(null);
    const session = await authService.login(payload);
    setUser(session.user);
    return session.user;
  }, []);

  const bootstrapAdmin = useCallback(
    async (payload: BootstrapAdminRequestDto): Promise<AuthenticatedUser> => {
      setExpiredNotice(null);
      const session = await authService.bootstrapAdmin(payload);
      setUser(session.user);
      return session.user;
    },
    []
  );

  const logout = useCallback(
    async (options?: { revokeAllSessions?: boolean; onAfterLogout?: () => void }): Promise<void> => {
      setIsLoggingOut(true);
      try {
        await authService.logout(Boolean(options?.revokeAllSessions));
      } catch {
        tokenStorage.clearSession();
      } finally {
        setUser(null);
        setIsLoggingOut(false);
        options?.onAfterLogout?.();
      }
    },
    []
  );

  const changePassword = useCallback(async (payload: ChangePasswordRequestDto): Promise<void> => {
    await authService.changePassword(payload);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isInitializing,
        isLoggingOut,
        expiredNotice,
        clearExpiredNotice,
        login,
        bootstrapAdmin,
        logout,
        refreshProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return context;
}
