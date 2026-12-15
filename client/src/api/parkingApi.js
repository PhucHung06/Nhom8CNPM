import axiosClient from './axiosClient';

export const parkingApi = {
  getSummary: () => axiosClient.get('/parking/summary'),
  getVehicles: (params = {}) => {
    const clean = {};
    if (params.householdId) clean.householdId = Number(params.householdId);
    if (params.vehicleType && params.vehicleType !== 'ALL') clean.vehicleType = params.vehicleType;
    if (params.keyword?.trim()) clean.keyword = params.keyword.trim();
    return axiosClient.get('/parking/vehicles', { params: clean });
  },
  createVehicle: (payload) => axiosClient.post('/parking/vehicles', payload),
  deleteVehicle: (id) => axiosClient.delete(`/parking/vehicles/${id}`),
  getSlots: (params = {}) => {
    const clean = {};
    if (params.status && params.status !== 'ALL') clean.status = params.status;
    if (params.vehicleType && params.vehicleType !== 'ALL') clean.vehicleType = params.vehicleType;
    if (params.zone?.trim()) clean.zone = params.zone.trim();
    return axiosClient.get('/parking/slots', { params: clean });
  },
  createSlot: (payload) => axiosClient.post('/parking/slots', payload),
  updateSlot: (id, payload) => axiosClient.put(`/parking/slots/${id}`, payload),
  deleteSlot: (id) => axiosClient.delete(`/parking/slots/${id}`),
  getContracts: (params = {}) => {
    const clean = {};
    if (params.status && params.status !== 'ALL') clean.status = params.status;
    if (params.keyword?.trim()) clean.keyword = params.keyword.trim();
    return axiosClient.get('/parking/contracts', { params: clean });
  },
  createContract: (payload) => axiosClient.post('/parking/contracts', payload),
  terminateContract: (id) => axiosClient.put(`/parking/contracts/${id}/terminate`),
};