export type PaymentMethod = "CASH" | "BANK_TRANSFER" | "PAYOS";

export type PaymentStatus = "PENDING" | "PAID" | "CANCELLED" | "FAILED";

export type Payment = {
  id: number;

  paymentCode: string;

  invoiceId: number;
  invoiceCode?: string;

  contractId?: number;
  contractCode?: string;

  roomId?: number;
  roomCode?: string;
  roomName?: string;

  tenantId?: number;
  tenantName?: string;
  tenantPhone?: string;

  paymentDate: string;

  amount: number;

  paymentMethod: PaymentMethod;

  status: PaymentStatus;

  transactionRef?: string;

  // VietQR thủ công
  qrContent?: string;
  qrCodeUrl?: string;

  // payOS
  payosOrderCode?: number;
  paymentLinkId?: string;
  checkoutUrl?: string;
  qrCode?: string;
  expiredAt?: string;

  note?: string;

  createdAt?: string;
  updatedAt?: string;
};

export type PaymentRequest = {
  invoiceId: number;
  paymentDate?: string;
  amount: number;
  note?: string;
};

export type PaymentQrRequest = {
  invoiceId: number;
  amount?: number;
  note?: string;
};