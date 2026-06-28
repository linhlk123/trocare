export interface UtilityReading {
  id: number;
  roomId: number;
  roomCode?: string;
  roomName?: string;
  readingMonth: number;
  readingYear: number;
  oldElectricNumber: number;
  newElectricNumber: number;
  electricUsage: number;
  oldWaterNumber: number;
  newWaterNumber: number;
  waterUsage: number;
  note?: string;
  createdAt?: string;
  updatedAt?: string;
}