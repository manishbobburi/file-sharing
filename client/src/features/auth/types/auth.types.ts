export interface User {
  id: string;
  name: string;
  email: string;
  storageUsedBytes: number;
  storageLimitBytes?: number;
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponseData {
  accessToken: string;
  user: User;
}

export interface SignupResponseData {
  user: User;
}

export interface RefreshResponseData {
  accessToken: string;
}
