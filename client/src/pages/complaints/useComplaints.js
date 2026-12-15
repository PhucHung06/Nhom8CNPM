import { useCallback, useEffect, useState } from 'react';
import { complaintApi } from '../../api/complaintApi';
import { getApiErrorMessage } from '../../api/axiosClient';

export function useComplaints(currentUser) {
  const currentUserRole = currentUser?.role;
  const currentUserApartmentCode = currentUser?.apartmentCode;
  const [complaints, setComplaints] = useState([]);
  const [filters, setFilters] = useState({ keyword: '', status: 'ALL', category: 'ALL' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ type: '', text: '' });

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await complaintApi.getAll(filters, {
        role: currentUserRole,
        apartmentCode: currentUserApartmentCode,
      });
      setComplaints(res.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Không thể tải danh sách khiếu nại'));
    } finally {
      setLoading(false);
    }
  }, [filters, currentUserRole, currentUserApartmentCode]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void fetchComplaints();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [fetchComplaints]);

  const createComplaint = async (formData) => {
    const res = await complaintApi.create(formData);
    setToast({ type: 'success', text: `Đã gửi khiếu nại ${res.data.ticketCode} thành công` });
    await fetchComplaints();
    return res.data;
  };

  const resolveComplaint = async (id, ticketCode, payload) => {
    const res = await complaintApi.resolve(id, payload);
    setToast({ type: 'success', text: `Đã xử lý & chốt phiếu ${ticketCode}` });
    await fetchComplaints();
    return res.data;
  };

  return {
    complaints,
    filters,
    setFilters,
    loading,
    error,
    toast,
    setToast,
    fetchComplaints,
    createComplaint,
    resolveComplaint,
  };
}