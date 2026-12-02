import { useCallback, useEffect, useState } from 'react';
import { Bell, Eye, Plus, Search, Send, Trash2 } from 'lucide-react';
import { notificationApi } from '../api/notificationApi';
import { householdApi } from '../api/householdApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatDateTime } from '../utils/formatters';

const SCOPE_LABELS = {
  ALL: { text: 'Toàn tòa nhà', cls: 'bg-blue-100 text-blue-800' },
  FLOOR: { text: 'Theo tầng', cls: 'bg-amber-100 text-amber-800' },
  HOUSEHOLD: { text: 'Hộ gia đình', cls: 'bg-emerald-100 text-emerald-800' },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [households, setHouseholds] = useState([]);
  const [filters, setFilters] = useState({ keyword: '', scope: 'ALL_FILTER' });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    scope: 'ALL',
    targetValue: '',
  });

  const [detailModal, setDetailModal] = useState({ open: false, item: null });

  const loadNotifications = useCallback(async () => {
    try {
      const res = await notificationApi.getAll(filters);
      setNotifications(res.data || []);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách thông báo'));
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadNotifications();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadNotifications]);

  useEffect(() => {
    let cancelled = false;
    householdApi
      .getAll({ status: 'ACTIVE' })
      .then((res) => {
        if (!cancelled) setHouseholds(res.data || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const openCreateModal = () => {
    setForm({ title: '', content: '', scope: 'ALL', targetValue: '' });
    setModalError('');
    setCreateOpen(true);
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    setModalError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        content: form.content,
        scope: form.scope,
        targetValue: form.scope === 'ALL' ? null : form.targetValue,
      };
      const res = await notificationApi.create(payload);
      setCreateOpen(false);
      setSuccessMsg(
        `Đã phát thông báo "${res.data.title}" tới ${res.data.totalRecipients} tài khoản cư dân.`
      );
      await loadNotifications();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Không thể gửi thông báo'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Xác nhận xóa mềm thông báo "${item.title}"?`)) return;
    try {
      await notificationApi.remove(item.id);
      setSuccessMsg(`Đã xóa mềm thông báo "${item.title}"`);
      await loadNotifications();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa thông báo'));
    }
  };

  const totalSent = notifications.length;
  const totalRecipientsSum = notifications.reduce((acc, n) => acc + (n.totalRecipients || 0), 0);
  const totalReadSum = notifications.reduce((acc, n) => acc + (n.readCount || 0), 0);
  const avgReadRate =
    totalRecipientsSum > 0 ? ((totalReadSum * 100) / totalRecipientsSum).toFixed(1) : '0.0';

  return (
    <div className="space-y-5 bg-white text-black">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-black flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" /> Quản lý Thông báo Cư dân (PB-012)
          </h1>
          <p className="text-slate-600">
            Soạn &amp; phát thông báo theo phạm vi (Toàn tòa nhà / Tầng / Hộ gia đình) và theo dõi tỷ lệ đã đọc
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
        >
          <Plus className="w-4 h-4" /> Soạn thông báo mới
        </button>
      </div>

      {/* Thống kê tổng quan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50">
          <div className="text-xs text-slate-600">Tổng số thông báo đã phát</div>
          <div className="text-xl font-bold text-black mt-1 tabular-nums">{totalSent}</div>
        </div>
        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50">
          <div className="text-xs text-slate-600">Tổng lượt đã đọc / lượt nhận</div>
          <div className="text-xl font-bold text-blue-700 mt-1 tabular-nums">
            {totalReadSum} / {totalRecipientsSum}
          </div>
        </div>
        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50">
          <div className="text-xs text-slate-600">Tỷ lệ đã đọc trung bình</div>
          <div className="text-xl font-bold text-green-700 mt-1 tabular-nums">{avgReadRate}%</div>
        </div>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded">{successMsg}</div>}

      {/* Bộ lọc */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-3 border border-slate-200 rounded-lg">
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            placeholder="Tìm theo tiêu đề, nội dung hoặc đối tượng..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded bg-white"
          />
        </div>
        <select
          value={filters.scope}
          onChange={(e) => setFilters({ ...filters, scope: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded bg-white"
        >
          <option value="ALL_FILTER">Tất cả phạm vi</option>
          <option value="ALL">Toàn tòa nhà (ALL)</option>
          <option value="FLOOR">Theo tầng (FLOOR)</option>
          <option value="HOUSEHOLD">Theo hộ gia đình (HOUSEHOLD)</option>
        </select>
      </div>

      {/* Bảng thông báo */}
      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-slate-100 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 text-cell">Tiêu đề thông báo</th>
              <th className="py-2.5 px-3 text-cell">Phạm vi</th>
              <th className="py-2.5 px-3 text-cell">Đối tượng</th>
              <th className="py-2.5 px-3 num-cell">Đã đọc / Tổng nhận</th>
              <th className="py-2.5 px-3 num-cell">Tỷ lệ đã đọc</th>
              <th className="py-2.5 px-3 text-cell">Người gửi</th>
              <th className="py-2.5 px-3 text-cell">Thời gian gửi</th>
              <th className="py-2.5 px-3 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {notifications.map((n) => {
              const badge = SCOPE_LABELS[n.scope] || { text: n.scope, cls: 'bg-slate-100 text-slate-700' };
              const rate = Number(n.readRate ?? 0);
              return (
                <tr key={n.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 text-cell font-semibold max-w-xs truncate" title={n.title}>
                    {n.title}
                  </td>
                  <td className="py-2.5 px-3 text-cell">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${badge.cls}`}>{badge.text}</span>
                  </td>
                  <td className="py-2.5 px-3 text-cell text-slate-700">
                    {n.scope === 'ALL'
                      ? 'Toàn bộ cư dân'
                      : n.scope === 'FLOOR'
                      ? `Tầng ${n.targetValue}`
                      : n.targetValue || '—'}
                  </td>
                  <td className="py-2.5 px-3 num-cell font-medium">
                    {n.readCount ?? 0} / {n.totalRecipients ?? 0}
                  </td>
                  <td className="py-2.5 px-3 num-cell">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-20 h-2 bg-slate-200 rounded overflow-hidden">
                        <div
                          className="h-full bg-green-600"
                          style={{ width: `${Math.min(100, Math.max(0, rate))}%` }}
                        />
                      </div>
                      <span className="font-semibold text-green-700 w-12 text-right">{rate.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-cell">{n.createdByName || '—'}</td>
                  <td className="py-2.5 px-3 text-cell">{formatDateTime(n.createdAt)}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setDetailModal({ open: true, item: n })}
                        className="p-1.5 border border-slate-300 rounded hover:bg-slate-100"
                        title="Xem nội dung"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(n)}
                        className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
                        title="Xóa mềm"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {notifications.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  Chưa có thông báo nào được phát
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal soạn & phát thông báo */}
      {createOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-base font-bold mb-4">Soạn &amp; Gửi Thông báo Cư dân</h2>
            {modalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{modalError}</div>
            )}
            <form onSubmit={handleSendNotification} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Tiêu đề thông báo</label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="VD: Thông báo bảo trì thang máy tòa A1"
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Phạm vi gửi</label>
                  <select
                    value={form.scope}
                    onChange={(e) => setForm({ ...form, scope: e.target.value, targetValue: '' })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="ALL">Toàn tòa nhà (ALL)</option>
                    <option value="FLOOR">Theo tầng (FLOOR)</option>
                    <option value="HOUSEHOLD">Hộ gia đình cụ thể (HOUSEHOLD)</option>
                  </select>
                </div>

                {form.scope === 'FLOOR' && (
                  <div>
                    <label className="block font-medium mb-1">Số tầng</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={form.targetValue}
                      onChange={(e) => setForm({ ...form, targetValue: e.target.value })}
                      placeholder="VD: 1"
                      className="w-full px-3 py-2 border border-slate-300 rounded text-right"
                    />
                  </div>
                )}

                {form.scope === 'HOUSEHOLD' && (
                  <div>
                    <label className="block font-medium mb-1">Chọn hộ gia đình</label>
                    <select
                      required
                      value={form.targetValue}
                      onChange={(e) => setForm({ ...form, targetValue: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                    >
                      <option value="">-- Chọn căn hộ / chủ hộ --</option>
                      {households.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.apartmentCode} — {h.headName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-medium mb-1">Nội dung chi tiết</label>
                <textarea
                  rows={5}
                  required
                  maxLength={5000}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Nhập nội dung thông báo gửi tới cư dân..."
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded font-medium"
                >
                  <Send className="w-4 h-4" /> {submitting ? 'Đang gửi...' : 'Phát thông báo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal xem chi tiết thông báo */}
      {detailModal.open && detailModal.item && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start gap-3 mb-3">
              <div>
                <h2 className="text-base font-bold">{detailModal.item.title}</h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Người gửi: {detailModal.item.createdByName || 'Ban quản lý'} •{' '}
                  {formatDateTime(detailModal.item.createdAt)}
                </p>
              </div>
              <button
                onClick={() => setDetailModal({ open: false, item: null })}
                className="px-3 py-1 border border-slate-300 rounded"
              >
                Đóng
              </button>
            </div>
            <div className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded text-xs flex flex-wrap gap-4">
              <span>
                Phạm vi: <strong>{SCOPE_LABELS[detailModal.item.scope]?.text || detailModal.item.scope}</strong>
              </span>
              <span>
                Đã đọc:{' '}
                <strong>
                  {detailModal.item.readCount ?? 0} / {detailModal.item.totalRecipients ?? 0} (
                  {Number(detailModal.item.readRate ?? 0).toFixed(1)}%)
                </strong>
              </span>
            </div>
            <div className="p-4 border border-slate-200 rounded whitespace-pre-line leading-relaxed">
              {detailModal.item.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
