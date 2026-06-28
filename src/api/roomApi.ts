import axiosClient from './axiosClient';
import type { Room } from '../types/room.type';

export const roomApi = {
  getAll: () => axiosClient.get<Room[]>('/rooms'),

  getById: (id: number) => axiosClient.get<Room>(`/rooms/${id}`),

  getByStatus: (status: string) => axiosClient.get<Room[]>(`/rooms?status=${status}`),

  create: (data: Omit<Room, 'id' | 'createdAt' | 'updatedAt'>) => axiosClient.post<Room>('/rooms', data),

  update: (id: number, data: Partial<Room>) => axiosClient.put<Room>(`/rooms/${id}`, data),

  delete: (id: number) => axiosClient.delete(`/rooms/${id}`),

  getMyRoom: () => axiosClient.get<Room[]>('/rooms/my')
};