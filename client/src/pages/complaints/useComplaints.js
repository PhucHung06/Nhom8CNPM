// FILE: client/src/pages/complaints/useComplaints.js
import { useState, useEffect, useCallback, useMemo } from 'react';
import { complaintApi } from '../../api/complaintApi';

export function useComplaints(currentUser) {
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [filters, setFilters] = useState({
    keyword: '',
    status: 'ALL',
    category: 'ALL',
  });

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const fetchComplaints = useCallback(
    async (activeFilters = filters) => {
      setIsLoading(true);
      try {
        const response = await complaintApi.getAll(activeFilters, currentUser);
        setComplaints(Array.isArray(response.data) ? response.data : []);
        setCurrentPage(1);
      } catch (error) {
        const msg =
          error.response?.data?.message ||
          'Không thể tải danh sách khiếu nại. Vui lòng kiểm tra kết nối.';
        setAlert({ type: 'error', message: msg });
      } finally {
        setIsLoading(false);
      }
    },
    [filters, currentUser]
  );

  useEffect(() => {
    fetchComplaints(filters);
  }, [fetchComplaints, filters]);

  const createComplaint = async (formData) => {
    const response = await complaintApi.create(formData);
    setAlert({
      type: 'success',
      message: `Đã gửi khiếu nại (${response.data.ticketCode}) thành công! Trạng thái hiện tại: Chờ xử lý.`,
    });
    await fetchComplaints(filters);
    return response.data;
  };

  const resolveComplaint = async (id, ticketCode, payload) => {
    const response = await complaintApi.resolve(id, payload);
    setAlert({
      type: 'success',
      message: `Đã gửi phản hồi và chốt hoàn thành ticket ${ticketCode} (Resolved).`,
    });
    await fetchComplaints(filters);
    return response.data;
  };

  const stats = useMemo(() => {
    const totalCount = complaints.length;
    const pendingCount = complaints.filter((c) => c.status === 'PENDING').length;
    const resolvedCount = complaints.filter((c) => c.status === 'RESOLVED').length;

    return {
      totalCount,
      pendingCount,
      resolvedCount,
    };
  }, [complaints]);

  const totalPages = Math.max(1, Math.ceil(complaints.length / pageSize));
  const paginatedComplaints = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return complaints.slice(startIndex, startIndex + pageSize);
  }, [complaints, currentPage, pageSize]);

  return {
    complaints,
    paginatedComplaints,
    isLoading,
    alert,
    setAlert,
    filters,
    setFilters,
    currentPage,
    setCurrentPage,
    totalPages,
    stats,
    fetchComplaints,
    createComplaint,
    resolveComplaint,
  };
}