import axiosClient from './axiosClient';
import type { UtilityReading } from '../types/utilityReading.type';

export const utilityReadingApi = {
  getAll: () => axiosClient.get<UtilityReading[]>('/utility-readings'),
  getById: (id: number) => axiosClient.get<UtilityReading>(`/utility-readings/${id}`),
  getByRoomId: (roomId: number) => axiosClient.get<UtilityReading[]>(`/utility-readings/room/${roomId}`),
  create: (data: Omit<UtilityReading, 'id' | 'electricUsage' | 'waterUsage' | 'createdAt' | 'updatedAt'>) => axiosClient.post<UtilityReading>('/utility-readings', data),
  update: (id: number, data: Partial<UtilityReading>) => axiosClient.put<UtilityReading>(`/utility-readings/${id}`, data),
  delete: (id: number) => axiosClient.delete(`/utility-readings/${id}`)
};