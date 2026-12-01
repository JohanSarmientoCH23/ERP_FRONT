export const AUTH_STORAGE_KEY = 'erp-minero-auth-v1';
export const SESSION_EXPIRED_NOTICE_KEY = 'erp-minero-session-expired-notice';

export interface StoredAuthSession {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
}

type SessionListener = () => void;

const sessionExpiredListeners = new Set<SessionListener>();
const tokenChangeListeners = new Set<SessionListener>();

function emitTokenChange(): void {
  tokenChangeListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignorar errores en suscriptores individuales
    }
  });
}

export const tokenStorage = {
  getSession(): StoredAuthSession | null {
    try {
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<StoredAuthSession>;
      if (
        typeof parsed.accessToken !== 'string' ||
        !parsed.accessToken ||
        typeof parsed.refreshToken !== 'string' ||
        !parsed.refreshToken
      ) {
        return null;
      }
      return {
        accessToken: parsed.accessToken,
        accessTokenExpiresAt: parsed.accessTokenExpiresAt ?? '',
        refreshToken: parsed.refreshToken,
        refreshTokenExpiresAt: parsed.refreshTokenExpiresAt ?? '',
      };
    } catch {
      return null;
    }
  },

  getAccessToken(): string | null {
    return this.getSession()?.accessToken ?? null;
  },

  getRefreshToken(): string | null {
    return this.getSession()?.refreshToken ?? null;
  },

  setSession(session: StoredAuthSession): void {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    window.sessionStorage.removeItem(SESSION_EXPIRED_NOTICE_KEY);
    emitTokenChange();
  },

  clearSession(): void {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    emitTokenChange();
  },

  notifySessionExpired(reason = 'Tu sesión ha expirado. Inicia sesión nuevamente para continuar.'): void {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.setItem(SESSION_EXPIRED_NOTICE_KEY, reason);
    emitTokenChange();
    sessionExpiredListeners.forEach((listener) => {
      try {
        listener();
      } catch {
        // Ignorar errores en suscriptores
      }
    });
  },

  consumeExpiredNotice(): string | null {
    const msg = window.sessionStorage.getItem(SESSION_EXPIRED_NOTICE_KEY);
    if (msg) {
      window.sessionStorage.removeItem(SESSION_EXPIRED_NOTICE_KEY);
    }
    return msg;
  },

  onSessionExpired(listener: SessionListener): () => void {
    sessionExpiredListeners.add(listener);
    return () => {
      sessionExpiredListeners.delete(listener);
    };
  },

  onTokenChange(listener: SessionListener): () => void {
    tokenChangeListeners.add(listener);
    const handleStorage = (event: StorageEvent) => {
      if (event.key === AUTH_STORAGE_KEY) {
        listener();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      tokenChangeListeners.delete(listener);
      window.removeEventListener('storage', handleStorage);
    };
  },
};
