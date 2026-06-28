export interface Contract {
  id: number;
  contractCode: string;
  roomId: number;
  roomCode?: string;
  roomName?: string;
  tenantId: number;
  tenantName?: string;
  tenantDateOfBirth?: string;
  tenantPhone?: string;
  tenantIdentityNumber?: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount: number;
  status: "ACTIVE" | "EXPIRED" | "TERMINATED" | "PENDING" | "ENDED" | "CANCELLED";
  note?: string;
  tenantAddress?: string;
  durationMonths?: number;
  createdAt?: string;
  updatedAt?: string;
}