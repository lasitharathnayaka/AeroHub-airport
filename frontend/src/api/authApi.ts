import axiosClient, { type ApiEnvelope } from '@/api/axiosClient';
import type { AuthResponse, LoginPayload, RegisterPayload, UserProfile } from '@/types/auth';

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await axiosClient.post<ApiEnvelope<AuthResponse>>('/api/auth/login', payload);
    return data.data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await axiosClient.post<ApiEnvelope<AuthResponse>>('/api/auth/register', payload);
    return data.data;
  },

  async googleLogin(credential: string): Promise<AuthResponse> {
    const { data } = await axiosClient.post<ApiEnvelope<AuthResponse>>('/api/auth/google', {
      credential,
    });
    return data.data;
  },

  async me(): Promise<UserProfile> {
    const { data } = await axiosClient.get<ApiEnvelope<UserProfile>>('/api/auth/me');
    return data.data;
  },
};
