import axiosClient from './axiosClient';

export const paymentApi = {
  getAllTransactions: (params = {}) => {
    const cleanParams = {};
    if (params.status && params.status !== 'ALL') cleanParams.status = params.status;
    if (params.keyword?.trim()) cleanParams.keyword = params.keyword.trim();
    return axiosClient.get('/payments/transactions', { params: cleanParams });
  },
  verifyVnPayReturn: (queryString) => axiosClient.get(`/payments/vnpay/return${queryString}`),
  confirmMockVnPay: (payload) => axiosClient.post('/payments/vnpay/mock-confirm', payload),
};