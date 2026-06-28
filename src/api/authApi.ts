import axiosClient from "./axiosClient";
import type { UserRole } from "../types/auth.type";

export interface AuthResponse {
  token: string;
  id: string;
  username: string;
  role: UserRole;
}

export const authApi = {
  adminLogin: (data: { username: string; password?: string }): Promise<AuthResponse> => {
    return axiosClient.post("/auth/login/admin", data);
  },
  
  tenantLogin: (data: { phone: string }): Promise<AuthResponse> => {
    return axiosClient.post("/auth/login/tenant", data);
  }
};
