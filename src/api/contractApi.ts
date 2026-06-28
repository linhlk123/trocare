import axiosClient from './axiosClient';
import type { Contract } from '../types/contract.type';

export const contractApi = {
  getAll: () => axiosClient.get<Contract[]>('/contracts'),
  getById: (id: number) => axiosClient.get<Contract>(`/contracts/${id}`),
  create: (data: Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>) => axiosClient.post<Contract>('/contracts', data),
  update: (id: number, data: Partial<Contract>) => axiosClient.put<Contract>(`/contracts/${id}`, data),
  terminate: (id: number) => axiosClient.put(`/contracts/${id}/terminate`),
  delete: (id: number) => axiosClient.delete(`/contracts/${id}`),
  getMyContracts: () => axiosClient.get<any[]>('/contracts/my')
};