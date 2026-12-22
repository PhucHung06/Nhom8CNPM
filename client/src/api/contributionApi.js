import axiosClient from './axiosClient';

export const contributionApi = {
  getAll: (params) => axiosClient.get('/contributions', { params }),
  getSummary: (params) => axiosClient.get('/contributions/summary', { params }),
  create: (data) => axiosClient.post('/contributions', data),
  remove: (id) => axiosClient.delete(`/contributions/${id}`),
};
