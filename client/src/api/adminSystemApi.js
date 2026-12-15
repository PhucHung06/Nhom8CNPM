import axiosClient from './axiosClient';

export const adminSystemApi = {
  getAuditLogs: (params = {}) => {
    const clean = { page: params.page ?? 0, size: params.size ?? 20 };
    if (params.targetTable?.trim()) clean.targetTable = params.targetTable.trim();
    if (params.actionName?.trim()) clean.actionName = params.actionName.trim();
    if (params.keyword?.trim()) clean.keyword = params.keyword.trim();
    return axiosClient.get('/admin/audit-logs', { params: clean });
  },
  getSettings: () => axiosClient.get('/admin/settings'),
  updateSetting: (key, payload) => axiosClient.put(`/admin/settings/${encodeURIComponent(key)}`, payload),
};