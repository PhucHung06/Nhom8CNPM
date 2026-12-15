import axiosClient from './axiosClient';

export const dashboardApi = {
  getSummary: (billingPeriod) => {
    const params = {};
    if (billingPeriod?.trim()) params.billingPeriod = billingPeriod.trim();
    return axiosClient.get('/dashboard/summary', { params });
  },
  getRevenueByPeriod: () => axiosClient.get('/dashboard/revenue-by-period'),
  downloadInvoicesExcel: (params = {}) => {
    const clean = {};
    if (params.billingPeriod?.trim()) clean.billingPeriod = params.billingPeriod.trim();
    if (params.status && params.status !== 'ALL') clean.status = params.status;
    return axiosClient.get('/reports/invoices/excel', { params: clean, responseType: 'blob' });
  },
  downloadInvoicesPdf: (params = {}) => {
    const clean = {};
    if (params.billingPeriod?.trim()) clean.billingPeriod = params.billingPeriod.trim();
    if (params.status && params.status !== 'ALL') clean.status = params.status;
    return axiosClient.get('/reports/invoices/pdf', { params: clean, responseType: 'blob' });
  },
  downloadReceiptPdf: (invoiceId) =>
    axiosClient.get(`/reports/invoices/${invoiceId}/receipt-pdf`, { responseType: 'blob' }),
};