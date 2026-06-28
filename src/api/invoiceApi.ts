import axiosClient from "./axiosClient";
import type { Invoice, InvoiceRequest } from "../types/invoice.type";

export const invoiceApi = {
  getAll: (status?: string): Promise<Invoice[]> => {
    const url = status ? `/invoices?status=${status}` : "/invoices";
    return axiosClient.get(url);
  },

  getById: (id: number): Promise<Invoice> => {
    return axiosClient.get(`/invoices/id/${id}`);
  },

  getByCode: (invoiceCode: string): Promise<Invoice> => {
    return axiosClient.get(`/invoices/code/${invoiceCode}`);
  },

  create: (data: InvoiceRequest): Promise<Invoice> => {
    return axiosClient.post("/invoices", data);
  },

  updateByCode: (invoiceCode: string, data: InvoiceRequest): Promise<Invoice> => {
    return axiosClient.put(`/invoices/code/${invoiceCode}`, data);
  },

  deleteByCode: (invoiceCode: string): Promise<void> => {
    return axiosClient.delete(`/invoices/code/${invoiceCode}`);
  },

  getByContractId: (contractId: number): Promise<Invoice[]> => {
    return axiosClient.get(`/invoices/contract/${contractId}`);
  },

  getByTenantId: (tenantId: number): Promise<Invoice[]> => {
    return axiosClient.get(`/invoices/tenant/${tenantId}`);
  },

  getMyInvoices: (): Promise<Invoice[]> => {
    return axiosClient.get("/invoices/my");
  },
};