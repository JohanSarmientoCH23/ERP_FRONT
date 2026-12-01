export function formatDateTime(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getInitials(fullName: string | null | undefined): string {
  if (!fullName || !fullName.trim()) return 'EM';
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatModuleLabel(moduleCode: string): string {
  const map: Record<string, string> = {
    security: 'Seguridad y Accesos',
    catalogs: 'Catálogos Base',
    operations: 'Operaciones Mineras',
    laboratory: 'Laboratorio Metalúrgico',
    treasury: 'Tesorería y Liquidaciones',
    commercial: 'Comercialización',
  };
  const key = moduleCode.trim().toLowerCase();
  return map[key] ?? moduleCode.charAt(0).toUpperCase() + moduleCode.slice(1);
}
