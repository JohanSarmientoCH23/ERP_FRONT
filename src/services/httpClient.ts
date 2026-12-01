import { ApiClientError } from './http/types';

/**
 * Adaptador local/mock reservado únicamente para vistas futuras aún no conectadas al backend .NET.
 * Los módulos conectados (auth, users) consumen directamente src/services/http/apiClient.ts.
 */
export const httpClient = {
  async requestMock<T>(_resource: string): Promise<T> {
    throw new ApiClientError({
      message: 'Este módulo aún no tiene un adaptador mock configurado. Conéctalo mediante apiClient.',
      status: 501,
      code: 'mock.not_implemented',
    });
  },
};
