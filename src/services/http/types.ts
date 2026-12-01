export interface ProblemDetailsPayload {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
  errors?: Record<string, string[]>;
  message?: string;
}

export interface NormalizedErrorResponse {
  status: number;
  data: {
    message: string;
    code?: string;
    validationErrors?: Record<string, string[]>;
  };
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly validationErrors?: Record<string, string[]>;
  public readonly response: NormalizedErrorResponse;

  constructor(params: {
    message: string;
    status: number;
    code?: string;
    validationErrors?: Record<string, string[]>;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.status = params.status;
    this.code = params.code;
    this.validationErrors = params.validationErrors;
    this.response = {
      status: params.status,
      data: {
        message: params.message,
        code: params.code,
        validationErrors: params.validationErrors,
      },
    };
  }
}

export interface RequestOptions {
  headers?: Record<string, string>;
  skipAuth?: boolean;
  signal?: AbortSignal;
}

export function extractApiErrorMessage(error: unknown, fallback = 'Ocurrió un error inesperado al procesar la solicitud.'): string {
  if (error instanceof ApiClientError) {
    return error.response.data.message || fallback;
  }
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof (error as { response?: { data?: { message?: unknown } } }).response?.data?.message === 'string'
  ) {
    return (error as { response: { data: { message: string } } }).response.data.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
