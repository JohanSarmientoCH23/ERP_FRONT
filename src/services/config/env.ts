/**
 * Único lector autorizado de import.meta.env en toda la aplicación.
 * Ningún otro archivo en src/ debe acceder directamente a import.meta.env.
 */

export interface AppEnvConfig {
  readonly apiUrl: string;
  readonly demoAccess: boolean;
  readonly isDev: boolean;
}

function normalizeApiUrl(rawUrl: string | undefined): string {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) {
    throw new Error(
      'Configuración inválida: VITE_API_URL es obligatoria (ej. /api en desarrollo o https://api.dominio.com/api).'
    );
  }
  return trimmed.endsWith('/') && trimmed.length > 1 ? trimmed.slice(0, -1) : trimmed;
}

function parseBooleanFlag(raw: string | boolean | undefined): boolean {
  if (typeof raw === 'boolean') return raw;
  return String(raw ?? '').trim().toLowerCase() === 'true';
}

const rawMetaEnv = import.meta.env;

export const env: AppEnvConfig = Object.freeze({
  apiUrl: normalizeApiUrl(rawMetaEnv.VITE_API_URL ?? (rawMetaEnv.MODE === 'test' ? 'http://localhost:5080/api' : undefined)),
  demoAccess: parseBooleanFlag(rawMetaEnv.VITE_DEMO_ACCESS),
  isDev: Boolean(rawMetaEnv.DEV),
});
