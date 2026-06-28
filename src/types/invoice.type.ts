export interface Invoice {
  id: number;
  invoiceCode: string;
  contractId: number;         // Mới
  contractCode?: string;
  utilityReadingId: number;   // Mới
  roomId?: number;
  roomCode?: string;
  roomName?: string;
  tenantId?: number;
  tenantName?: string;

  invoiceMonth: number;
  invoiceYear: number;

  roomAmount: number;
  electricUnitPrice: number;
  electricUsage?: number;
  waterUnitPrice: number;
  waterUsage?: number;
  serviceAmount: number;
  otherAmount: number;
  discountAmount: number;

  amountDue: number;
  amountPaid: number;
  remainingAmount: number | null;

  dueDate?: string;
  status: "UNPAID" | "PAID" | "OVERDUE" | "CANCELLED";
  note?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface InvoiceRequest {
  invoiceCode?: string;
  contractId: number;
  utilityReadingId: number;
  invoiceMonth: number;
  invoiceYear: number;
  roomAmount: number;
  electricUnitPrice: number;
  electricUsage?: number;
  waterUnitPrice: number;
  waterUsage?: number;
  serviceAmount: number;
  otherAmount: number;
  discountAmount: number;
  dueDate?: string;
  status?: "UNPAID" | "PARTIALLY_PAID" | "PAID" | "OVERDUE" | "CANCELLED";
  note?: string;
}