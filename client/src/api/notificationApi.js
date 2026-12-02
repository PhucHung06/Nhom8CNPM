import axiosClient from './axiosClient';

export const notificationApi = {
  getAll: (params = {}) => {
    const cleanParams = {};
    if (params.keyword?.trim()) cleanParams.keyword = params.keyword.trim();
    if (params.scope && params.scope !== 'ALL_FILTER') cleanParams.scope = params.scope;
    return axiosClient.get('/notifications', { params: cleanParams });
  },
  getById: (id) => axiosClient.get(`/notifications/${id}`),
  create: (payload) => axiosClient.post('/notifications', payload),
  remove: (id) => axiosClient.delete(`/notifications/${id}`),
};
