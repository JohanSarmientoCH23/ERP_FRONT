export interface BootstrapAdminRequestDto {
  companyNit: string;
  companyLegalName: string;
  companyTradeName?: string | null;
  baseCurrencyCode: string;
  adminEmail: string;
  adminPassword: string;
  adminFullName: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RefreshTokenRequestDto {
  refreshToken: string;
}

export interface LogoutRequestDto {
  refreshToken?: string | null;
  revokeAllSessions?: boolean;
}

export interface ChangePasswordRequestDto {
  currentPassword: string;
  newPassword: string;
}

export interface CurrentUserResponseDto {
  id: string;
  companyId: string;
  email: string;
  fullName: string;
  isActive: boolean;
  roles: string[];
  permissions: string[];
}

export interface AuthTokensResponseDto {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  user: CurrentUserResponseDto;
}
