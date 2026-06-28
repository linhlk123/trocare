export type UserRole = 'ADMIN' | 'TENANT';

export interface User {
  id?: string;
  username: string;
  role: UserRole;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  loading: boolean;
}

