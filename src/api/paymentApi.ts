import axiosClient from "./axiosClient";
import type {
  Payment,
  PaymentRequest,
  PaymentQrRequest,
} from "../types/payment.type";

export const paymentApi = {
  getAll: (status?: string): Promise<Payment[]> => {
    const url = status ? `/payments?status=${status}` : "/payments";
    return axiosClient.get(url);
  },

  getById: (id: number): Promise<Payment> => {
    return axiosClient.get(`/payments/${id}`);
  },

  getByCode: (paymentCode: string): Promise<Payment> => {
    return axiosClient.get(`/payments/code/${paymentCode}`);
  },

  getByInvoiceId: (invoiceId: number): Promise<Payment[]> => {
    return axiosClient.get(`/payments/invoice/${invoiceId}`);
  },

  createCash: (data: PaymentRequest): Promise<Payment> => {
    return axiosClient.post("/payments/cash", data);
  },

  createVietQr: (data: PaymentQrRequest): Promise<Payment> => {
    return axiosClient.post("/payments/vietqr", data);
  },

  createPayOs: (data: PaymentQrRequest): Promise<Payment> => {
    return axiosClient.post("/payments/payos", data);
  },

  confirmByCode: (paymentCode: string): Promise<Payment> => {
    return axiosClient.put(`/payments/code/${paymentCode}/confirm`);
  },

  cancelByCode: (paymentCode: string): Promise<Payment> => {
    return axiosClient.put(`/payments/code/${paymentCode}/cancel`);
  },

  deletePayment: (id: number) => {
    return axiosClient.delete(`/payments/${id}`);
  },

  getMyPayments: (): Promise<Payment[]> => {
    return axiosClient.get("/payments/my");
  },
};