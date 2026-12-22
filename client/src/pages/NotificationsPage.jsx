import { useCallback, useEffect, useState } from 'react';
import { Eye, Plus, Search, Send, Trash2 } from 'lucide-react';
import { notificationApi } from '../api/notificationApi';
import { householdApi } from '../api/householdApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatDateTime } from '../utils/formatters';

const SCOPE_LABELS = {
  ALL: { text: 'Toàn tòa nhà', cls: 'bg-blue-100 text-blue-800' },
  FLOOR: { text: 'Theo tầng', cls: 'bg-amber-100 text-amber-800' },
  HOUSEHOLD: { text: 'Hộ gia đình', cls: 'bg-emerald-100 text-emerald-800' },
};

const QUICK_TEMPLATES = [
  {
    label: 'Thu phí tháng',
    title: 'Thông báo thu phí định kỳ tháng 12/2026',
    content:
      'Kính gửi Quý cư dân BlueMoon,\nBan Quản lý trân trọng thông báo các khoản phí dịch vụ, điện, nước, Internet và gửi xe tháng 12/2026 đã được phát hành.\nQuý cư dân vui lòng kiểm tra hóa đơn và thanh toán trước ngày 30/12/2026.',
  },
  {
    label: 'Bảo trì điện/nước',
    title: 'Thông báo lịch bảo trì hệ thống điện nước',
    content:
      'Kính gửi Quý cư dân BlueMoon,\nBan Quản lý sẽ tiến hành bảo trì hệ thống kỹ thuật vào sáng ngày .../.../2026 (từ 08:30 đến 11:30).\nMong Quý cư dân sắp xếp sinh hoạt và thông cảm vì sự bất tiện này.',
  },
  {
    label: 'Vận động đóng góp',
    title: 'Vận động đóng góp quỹ tự nguyện đợt cuối năm',
    content:
      'Kính gửi Quý cư dân BlueMoon,\nBan Quản trị phát động đợt đóng góp tự nguyện ủng hộ Quỹ vì người nghèo và Quỹ khuyến học.\nMọi đóng góp xin gửi về văn phòng Ban Quản lý hoặc chuyển khoản theo thông báo.',
  },
];

const RESIDENTIAL_FLOORS = Array.from({ length: 24 }, (_, idx) => idx + 6);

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
    if (!window.confirm(`Xác nhận xóa thông báo "${item.title}"?`)) return;
    try {
      await notificationApi.remove(item.id);
      setSuccessMsg(`Đã xóa thông báo "${item.title}"`);
      await loadNotifications();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa thông báo'));
    }
  };

  const countByFloor = (floor) =>
    households.filter((h) => String(h.floor) === String(floor)).length;

  const estimatedHouseholdCount =
    form.scope === 'ALL'
      ? households.length
      : form.scope === 'FLOOR'
      ? form.targetValue
        ? countByFloor(form.targetValue)
        : 0
      : form.targetValue
      ? 1
      : 0;

  return (
    <div className="space-y-4 bg-white text-black">
      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-md">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded-md">{successMsg}</div>}

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            placeholder="Tìm theo tiêu đề, nội dung..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-md bg-white"
          />
        </div>
        <select
          value={filters.scope}
          onChange={(e) => setFilters({ ...filters, scope: e.target.value })}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="ALL_FILTER">Tất cả phạm vi</option>
          <option value="ALL">Toàn tòa nhà</option>
          <option value="FLOOR">Theo tầng</option>
          <option value="HOUSEHOLD">Theo hộ gia đình</option>
        </select>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Soạn thông báo
        </button>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 text-cell">Tiêu đề</th>
              <th className="py-2.5 px-3 text-cell">Phạm vi</th>
              <th className="py-2.5 px-3 text-cell">Đối tượng</th>
              <th className="py-2.5 px-3 num-cell">Đã đọc</th>
              <th className="py-2.5 px-3 num-cell">Tỷ lệ</th>
              <th className="py-2.5 px-3 text-cell">Người gửi</th>
              <th className="py-2.5 px-3 text-cell">Thời gian</th>
              <th className="py-2.5 px-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {notifications.map((n) => {
              const badge = SCOPE_LABELS[n.scope] || { text: n.scope, cls: 'bg-slate-100 text-slate-700' };
              const rate = Number(n.readRate ?? 0);
              return (
                <tr key={n.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 text-cell font-medium max-w-xs truncate" title={n.title}>
                    {n.title}
                  </td>
                  <td className="py-2.5 px-3 text-cell whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${badge.cls}`}>{badge.text}</span>
                  </td>
                  <td className="py-2.5 px-3 text-cell text-slate-700 whitespace-nowrap">
                    {n.scope === 'ALL'
                      ? 'Toàn bộ'
                      : n.scope === 'FLOOR'
                      ? `Tầng ${n.targetValue}`
                      : n.targetValue || '—'}
                  </td>
                  <td className="py-2.5 px-3 num-cell whitespace-nowrap">
                    {n.readCount ?? 0} / {n.totalRecipients ?? 0}
                  </td>
                  <td className="py-2.5 px-3 num-cell whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-slate-200 rounded overflow-hidden">
                        <div
                          className="h-full bg-emerald-600"
                          style={{ width: `${Math.min(100, Math.max(0, rate))}%` }}
                        />
                      </div>
                      <span className="font-medium text-emerald-700 w-12 text-right">{rate.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-cell whitespace-nowrap">{n.createdByName || '—'}</td>
                  <td className="py-2.5 px-3 text-cell whitespace-nowrap">{formatDateTime(n.createdAt)}</td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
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
                        title="Xóa"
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
                <span className="block text-xs text-slate-600 mb-1.5">Mẫu soạn nhanh:</span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => setForm({ ...form, title: tpl.title, content: tpl.content })}
                      className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-slate-50 hover:bg-slate-100"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Tiêu đề thông báo</label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="VD: Thông báo bảo trì thang máy tòa nhà BlueMoon"
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>

              <div className={form.scope === 'ALL' ? '' : 'grid grid-cols-1 md:grid-cols-2 gap-3'}>
                <div>
                  <label className="block font-medium mb-1">Phạm vi gửi</label>
                  <select
                    value={form.scope}
                    onChange={(e) => setForm({ ...form, scope: e.target.value, targetValue: '' })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="ALL">Toàn tòa nhà</option>
                    <option value="FLOOR">Theo tầng (6–29)</option>
                    <option value="HOUSEHOLD">Hộ gia đình cụ thể</option>
                  </select>
                </div>

                {form.scope === 'FLOOR' && (
                  <div>
                    <label className="block font-medium mb-1">Chọn tầng</label>
                    <select
                      required
                      value={form.targetValue}
                      onChange={(e) => setForm({ ...form, targetValue: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                    >
                      <option value="">-- Chọn tầng --</option>
                      {RESIDENTIAL_FLOORS.map((f) => (
                        <option key={f} value={String(f)}>
                          Tầng {f} ({countByFloor(f)} hộ)
                        </option>
                      ))}
                    </select>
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

              <p className="text-xs text-slate-600">
                Dự kiến gửi tới <strong>{estimatedHouseholdCount}</strong> hộ đang cư trú.
              </p>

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
