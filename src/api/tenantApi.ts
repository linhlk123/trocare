import axiosClient from './axiosClient';
import type { Tenant } from '../types/tenant.type';

export const tenantApi = {
  getAll: () => axiosClient.get<Tenant[]>('/tenants'),
  
  getById: (id: number) => axiosClient.get<Tenant>(`/tenants/${id}`),
  
  create: (data: Omit<Tenant, 'id' | 'createdAt' | 'updatedAt'>) => axiosClient.post<Tenant>('/tenants', data),
  
  update: (id: number, data: Partial<Tenant>) => axiosClient.put<Tenant>(`/tenants/${id}`, data),
  
  delete: (id: number) => axiosClient.delete(`/tenants/${id}`),

  getMyProfile: () => axiosClient.get<Tenant>('/tenants/my'),

  updateMyProfile: (data: Partial<Tenant>) => axiosClient.put<Tenant>('/tenants/my', data)
};