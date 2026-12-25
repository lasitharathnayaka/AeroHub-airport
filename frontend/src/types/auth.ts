export type UserRole = 'PASSENGER' | 'AIRLINE_STAFF' | 'GATE_AGENT' | 'OPS_LEAD' | 'ADMIN';

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  targetRoute: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  user: UserProfile;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}
