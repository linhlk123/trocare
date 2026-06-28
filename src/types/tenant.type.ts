export interface Tenant {
  id: number;
  fullName: string;
  phone?: string;
  email?: string;
  identityNumber?: string;
  dateOfBirth?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  address?: string;
  note?: string;
  userId?: string;
  createdAt?: string;
  updatedAt?: string;
}