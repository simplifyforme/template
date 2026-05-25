import { api } from './client';
import type {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  MessageResponse,
  RefreshResponse,
  RegisterRequest,
  ResetPasswordRequest,
  UserResponse,
} from '../../types/api';

export const authApi = {
  register: (data: RegisterRequest) =>
    api.post<MessageResponse>('/api/auth/register', data),

  confirm: (token: string) =>
    api.get<MessageResponse>(`/api/auth/confirm?token=${encodeURIComponent(token)}`),

  login: (data: LoginRequest) =>
    api.post<LoginResponse>('/api/auth/login', data),

  logout: (refreshToken: string) =>
    api.post<void>('/api/auth/logout', { refreshToken }),

  refresh: (refreshToken: string) =>
    api.post<RefreshResponse>('/api/auth/refresh', { refreshToken }),

  forgotPassword: (email: string) =>
    api.post<MessageResponse>('/api/auth/forgot-password', { email }),

  resetPassword: (data: ResetPasswordRequest) =>
    api.post<MessageResponse>('/api/auth/reset-password', data),

  changePassword: (data: ChangePasswordRequest) =>
    api.post<MessageResponse>('/api/auth/change-password', data),
};

export const userApi = {
  me: () => api.get<UserResponse>('/api/users/me'),
};
