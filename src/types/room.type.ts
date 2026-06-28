export interface Room {
  id: number;
  roomCode: string;
  roomName: string;
  floorNumber: number;
  area: number;
  basePrice: number;
  depositAmount: number;
  status: "AVAILABLE" | "OCCUPIED" | "MAINTENANCE" | "INACTIVE";
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}