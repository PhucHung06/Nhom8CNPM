import axiosClient from './axiosClient';

export const residentApi = {
  getAll: (params = {}) => {
    const cleanParams = {};
    if (params.householdId) cleanParams.householdId = Number(params.householdId);
    if (params.status && params.status !== 'ALL') cleanParams.status = params.status;
    if (params.keyword?.trim()) cleanParams.keyword = params.keyword.trim();
    return axiosClient.get('/residents', { params: cleanParams });
  },
  getByHousehold: (householdId) => axiosClient.get(`/residents/household/${householdId}`),
  create: (payload) => axiosClient.post('/residents', payload),
  update: (id, payload) => axiosClient.put(`/residents/${id}`, payload),
  remove: (id) => axiosClient.delete(`/residents/${id}`),
  getMyHousehold: () => axiosClient.get('/resident/my-household'),
  getMyUtilities: (params = {}) => {
    const cleanParams = {};
    if (params.billingPeriod?.trim()) cleanParams.billingPeriod = params.billingPeriod.trim();
    if (params.serviceType && params.serviceType !== 'ALL') cleanParams.serviceType = params.serviceType;
    return axiosClient.get('/resident/utilities', { params: cleanParams });
  },
  getMyInvoices: (params = {}) => {
    const cleanParams = {};
    if (params.billingPeriod?.trim()) cleanParams.billingPeriod = params.billingPeriod.trim();
    if (params.status && params.status !== 'ALL') cleanParams.status = params.status;
    return axiosClient.get('/resident/invoices', { params: cleanParams });
  },
  getMyInvoiceDetail: (id) => axiosClient.get(`/resident/invoices/${id}`),
  createVnPayUrl: (invoiceId) => axiosClient.post(`/resident/invoices/${invoiceId}/vnpay-url`),
  getMyTransactions: () => axiosClient.get('/resident/transactions'),
  getMyVehicles: () => axiosClient.get('/resident/vehicles'),
  createMyVehicle: (payload) => axiosClient.post('/resident/vehicles', payload),
  updateMyVehicle: (id, payload) => axiosClient.put(`/resident/vehicles/${id}`, payload),
  deleteMyVehicle: (id) => axiosClient.delete(`/resident/vehicles/${id}`),
  getMyParkingContracts: () => axiosClient.get('/resident/parking-contracts'),
  getMyNotifications: () => axiosClient.get('/resident/notifications'),
  updateMyNotificationReadStatus: (id, isRead) =>
    axiosClient.put(`/resident/notifications/${id}/read-status`, { isRead }),
};