import { env } from '../config/env';
import { ENDPOINTS } from '../endpoints';
import { tokenStorage, type StoredAuthSession } from './tokenStorage';
import { ApiClientError, type ProblemDetailsPayload, type RequestOptions } from './types';

interface RefreshEndpointPayload {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
}

const DOMAIN_CODE_TRANSLATIONS: Record<string, string> = {
  'auth.invalid_credentials': 'Correo electrónico o contraseña incorrectos.',
  'auth.user_inactive': 'La cuenta de usuario se encuentra inactiva.',
  'auth.company_inactive': 'La empresa asociada a esta cuenta se encuentra inactiva.',
  'auth.already_bootstrapped': 'El sistema ya fue inicializado previamente. Inicia sesión con tu cuenta administradora.',
  'auth.invalid_current_password': 'La contraseña actual ingresada no es correcta.',
  'auth.unauthenticated': 'Debes iniciar sesión para realizar esta operación.',
  'auth.invalid_refresh_token': 'La sesión no pudo renovarse. Inicia sesión nuevamente.',
  'auth.refresh_token_expired': 'Tu sesión expiró. Por favor vuelve a iniciar sesión.',
  'auth.refresh_token_reused': 'Se detectó un conflicto de sesión por seguridad. Inicia sesión nuevamente.',
  'user.email_already_exists': 'Ya existe un usuario registrado con ese correo electrónico.',
  'user.cannot_deactivate_self': 'No puedes desactivar tu propia cuenta activa.',
  'user.cannot_delete_self': 'No puedes eliminar tu propia cuenta activa.',
  'user.cross_company_forbidden': 'No tienes autorización para acceder a recursos de otra empresa.',
  'user.not_found': 'El usuario solicitado no fue encontrado.',
  'role.code_already_exists': 'Ya existe un rol registrado con ese código.',
  'role.not_found': 'Uno o más roles seleccionados no existen.',
  'permission.code_already_exists': 'Ya existe un permiso registrado con ese código.',
  'permission.not_found': 'Uno o más permisos seleccionados no existen.',
  'validation.failed': 'Revisa los datos ingresados: uno o más campos contienen errores de validación.',
  'internal.error':
    'Error interno en el servidor (.NET 500). Revisa la consola del backend (conexión PostgreSQL, migraciones o SigningKey JWT).',
};

let inFlightRefreshPromise: Promise<string | null> | null = null;

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${env.apiUrl}${normalizedPath}`;
}

function formatProblemMessage(status: number, payload: ProblemDetailsPayload | null): string {
  if (payload?.code && DOMAIN_CODE_TRANSLATIONS[payload.code]) {
    if (payload.code === 'validation.failed' && payload.errors) {
      const firstErrors = Object.entries(payload.errors)
        .flatMap(([field, messages]) => messages.map((msg) => `${field}: ${msg}`))
        .slice(0, 3);
      if (firstErrors.length > 0) {
        return `${DOMAIN_CODE_TRANSLATIONS[payload.code]} (${firstErrors.join(' | ')})`;
      }
    }
    return DOMAIN_CODE_TRANSLATIONS[payload.code];
  }

  if (payload?.errors) {
    const flatMessages = Object.values(payload.errors).flat().filter(Boolean);
    if (flatMessages.length > 0) {
      return flatMessages.join(' ');
    }
  }

  if (payload?.detail && payload.detail.trim()) {
    return payload.detail.trim();
  }

  if (payload?.message && payload.message.trim()) {
    return payload.message.trim();
  }

  if (payload?.title && payload.title.trim()) {
    return payload.title.trim();
  }

  if (status === 401) return 'No autorizado. Verifica tus credenciales o vuelve a iniciar sesión.';
  if (status === 403) return 'No cuentas con los permisos necesarios para ejecutar esta acción.';
  if (status === 404) return 'El recurso solicitado no fue encontrado.';
  if (status === 429) return 'Demasiadas solicitudes seguidas. Espera unos segundos e inténtalo de nuevo.';
  if (status >= 500) return 'Error interno en el servidor. Inténtalo nuevamente en unos instantes.';
  return `Error en la solicitud (HTTP ${status}).`;
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  let payload: ProblemDetailsPayload | null = null;
  try {
    const text = await response.text();
    if (text) {
      payload = JSON.parse(text) as ProblemDetailsPayload;
    }
  } catch {
    payload = null;
  }

  const message = formatProblemMessage(response.status, payload);
  return new ApiClientError({
    message,
    status: response.status,
    code: payload?.code,
    validationErrors: payload?.errors,
  });
}

async function executeCrossTabRefresh(failedAccessToken: string | null): Promise<string | null> {
  const performRefresh = async (): Promise<string | null> => {
    const latestSession = tokenStorage.getSession();
    if (!latestSession?.refreshToken) {
      return null;
    }

    // Si otra pestaña ya renovó el accessToken mientras esperábamos el candado, reutilizarlo sin gastar el refreshToken rotado
    if (failedAccessToken && latestSession.accessToken && latestSession.accessToken !== failedAccessToken) {
      return latestSession.accessToken;
    }

    try {
      const response = await fetch(buildUrl(ENDPOINTS.auth.refresh), {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: latestSession.refreshToken }),
      });

      if (!response.ok) {
        tokenStorage.notifySessionExpired();
        return null;
      }

      const refreshed = (await response.json()) as RefreshEndpointPayload;
      const nextSession: StoredAuthSession = {
        accessToken: refreshed.accessToken,
        accessTokenExpiresAt: refreshed.accessTokenExpiresAt,
        refreshToken: refreshed.refreshToken,
        refreshTokenExpiresAt: refreshed.refreshTokenExpiresAt,
      };
      tokenStorage.setSession(nextSession);
      return nextSession.accessToken;
    } catch {
      // Fallo de red transitorio: no borrar sesión inmediatamente salvo rechazo explícito del servidor, pero devolver null
      return null;
    }
  };

  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request('erp-minero-auth-refresh-lock', performRefresh);
  }

  return performRefresh();
}

function refreshAccessTokenOnce(failedAccessToken: string | null): Promise<string | null> {
  if (!inFlightRefreshPromise) {
    inFlightRefreshPromise = executeCrossTabRefresh(failedAccessToken).finally(() => {
      inFlightRefreshPromise = null;
    });
  }
  return inFlightRefreshPromise;
}

function isAuthPublicEndpoint(path: string): boolean {
  return (
    path.startsWith(ENDPOINTS.auth.login) ||
    path.startsWith(ENDPOINTS.auth.refresh) ||
    path.startsWith(ENDPOINTS.auth.bootstrap)
  );
}

async function request<TResponse>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
  options: RequestOptions = {},
  isRetry = false
): Promise<TResponse> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (body !== undefined) {
    headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
  }

  const usedAccessToken = options.skipAuth ? null : tokenStorage.getAccessToken();
  if (usedAccessToken) {
    headers.Authorization = `Bearer ${usedAccessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: options.signal,
    });
  } catch (networkError) {
    const isAbort = networkError instanceof DOMException && networkError.name === 'AbortError';
    throw new ApiClientError({
      message: isAbort
        ? 'La solicitud fue cancelada.'
        : 'No se pudo conectar con el servidor de ERP Minero. Verifica que el backend (.NET) esté en ejecución.',
      status: 0,
      code: isAbort ? 'request.aborted' : 'network.unreachable',
    });
  }

  if (
    response.status === 401 &&
    !isRetry &&
    !options.skipAuth &&
    !isAuthPublicEndpoint(path) &&
    Boolean(tokenStorage.getRefreshToken())
  ) {
    const renewedAccessToken = await refreshAccessTokenOnce(usedAccessToken);
    if (renewedAccessToken) {
      return request<TResponse>(method, path, body, options, true);
    }
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  const text = await response.text();
  if (!text) {
    return undefined as TResponse;
  }

  return JSON.parse(text) as TResponse;
}

export const apiClient = {
  get<TResponse>(path: string, options?: RequestOptions): Promise<TResponse> {
    return request<TResponse>('GET', path, undefined, options);
  },

  post<TResponse>(path: string, body?: unknown, options?: RequestOptions): Promise<TResponse> {
    return request<TResponse>('POST', path, body, options);
  },

  put<TResponse>(path: string, body?: unknown, options?: RequestOptions): Promise<TResponse> {
    return request<TResponse>('PUT', path, body, options);
  },

  patch<TResponse>(path: string, body?: unknown, options?: RequestOptions): Promise<TResponse> {
    return request<TResponse>('PATCH', path, body, options);
  },

  delete<TResponse = void>(path: string, options?: RequestOptions): Promise<TResponse> {
    return request<TResponse>('DELETE', path, undefined, options);
  },
};
