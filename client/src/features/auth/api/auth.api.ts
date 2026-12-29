import { apiClient } from '@/lib/axios';
import { ApiSuccessResponse } from '@/types';
import {
  LoginPayload,
  LoginResponseData,
  RefreshResponseData,
  SignupPayload,
  SignupResponseData,
  User,
} from '../types/auth.types';

export const authApi = {
  async login(payload: LoginPayload): Promise<LoginResponseData> {
    const res = await apiClient.post<ApiSuccessResponse<LoginResponseData>>(
      '/auth/login',
      payload
    );
    return res.data.data;
  },

  async signup(payload: SignupPayload): Promise<SignupResponseData> {
    const res = await apiClient.post<ApiSuccessResponse<SignupResponseData>>(
      '/auth/signup',
      payload
    );
    return res.data.data;
  },

  async refresh(): Promise<RefreshResponseData> {
    const res = await apiClient.post<ApiSuccessResponse<RefreshResponseData>>(
      '/auth/refresh'
    );
    return res.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<ApiSuccessResponse<User>>('/users/me');
    return res.data.data;
  },
};
