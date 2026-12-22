import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { contributionApi } from '../api/contributionApi';
import { feeApi } from '../api/feeApi';
import { householdApi } from '../api/householdApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatDate, formatVnd } from '../utils/formatters';

const PAYMENT_LABELS = {
  CASH: 'Tiền mặt',
  TRANSFER: 'Chuyển khoản',
  VNPAY: 'VNPAY',
};

const EMPTY_FORM = {
  feeItemId: '',
  householdId: '',
  amount: '50000',
  contributionDate: new Date().toISOString().slice(0, 10),
  paymentMethod: 'CASH',
  note: '',
};

export default function ContributionsPage() {
  const [contributions, setContributions] = useState([]);
  const [summary, setSummary] = useState({
    totalAmount: 0,
    totalTransactions: 0,
    totalParticipatingHouseholds: 0,
    funds: [],
  });
  const [funds, setFunds] = useState([]);
  const [households, setHouseholds] = useState([]);
  const [filters, setFilters] = useState({ feeItemId: '', campaignPeriod: '', keyword: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalError, setModalError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const loadData = useCallback(async () => {
    try {
      const params = {};
      if (filters.feeItemId) params.feeItemId = Number(filters.feeItemId);
      if (filters.campaignPeriod) params.campaignPeriod = filters.campaignPeriod;
      if (filters.keyword.trim()) params.keyword = filters.keyword.trim();

      const [listRes, summaryRes, feeRes, hhRes] = await Promise.all([
        contributionApi.getAll(params),
        contributionApi.getSummary(
          filters.campaignPeriod ? { campaignPeriod: filters.campaignPeriod } : {}
        ),
        feeApi.getAll({ feeType: 'VOLUNTARY', isActive: true }),
        householdApi.getAll({ status: 'ACTIVE' }),
      ]);

      setContributions(listRes.data || []);
      setSummary(summaryRes.data || { totalAmount: 0, totalTransactions: 0, totalParticipatingHouseholds: 0, funds: [] });
      setFunds(feeRes.data || []);
      setHouseholds(hhRes.data || []);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải dữ liệu đóng góp tự nguyện'));
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openCreateModal = () => {
    setForm({
      ...EMPTY_FORM,
      feeItemId: funds[0]?.id ? String(funds[0].id) : '',
      householdId: households[0]?.id ? String(households[0].id) : '',
    });
    setModalError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    try {
      await contributionApi.create({
        feeItemId: Number(form.feeItemId),
        householdId: Number(form.householdId),
        amount: Number(form.amount),
        contributionDate: form.contributionDate,
        campaignPeriod: form.contributionDate ? form.contributionDate.slice(0, 7) : undefined,
        paymentMethod: form.paymentMethod,
        note: form.note,
      });
      setModalOpen(false);
      loadData();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Không thể ghi nhận đóng góp'));
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xác nhận xóa khoản đóng góp ${formatVnd(row.amount)} của căn ${row.apartmentCode}?`)) return;
    try {
      await contributionApi.remove(row.id);
      loadData();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa bản ghi đóng góp'));
    }
  };

  return (
    <div className="space-y-4 bg-white text-black">
      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-md">{errorMsg}</div>}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm border border-slate-200 rounded-md px-4 py-2.5">
        <span>
          Tổng đã thu:{' '}
          <strong className="num-cell">{formatVnd(summary.totalAmount || 0)}</strong>
        </span>
        <span>
          Số hộ tham gia:{' '}
          <strong className="num-cell">{summary.totalParticipatingHouseholds || 0}</strong>
        </span>
        <span>
          Tổng lượt đóng:{' '}
          <strong className="num-cell">{summary.totalTransactions || 0}</strong>
        </span>
      </div>

      {summary.funds && summary.funds.length > 0 && (
        <div className="border border-slate-300 rounded-md overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300">
                <th className="text-cell px-4 py-2.5 font-bold">Tên quỹ tự nguyện</th>
                <th className="num-cell px-4 py-2.5 font-bold">Số hộ đã góp</th>
                <th className="num-cell px-4 py-2.5 font-bold">Số lượt</th>
                <th className="num-cell px-4 py-2.5 font-bold">Tổng tiền đã thu</th>
              </tr>
            </thead>
            <tbody>
              {summary.funds.map((f) => (
                <tr key={f.feeItemId} className="border-b border-slate-200 last:border-b-0">
                  <td className="text-cell px-4 py-2 font-medium">{f.feeName}</td>
                  <td className="num-cell px-4 py-2">{f.householdCount}</td>
                  <td className="num-cell px-4 py-2">{f.transactionCount}</td>
                  <td className="num-cell px-4 py-2 font-medium">{formatVnd(f.totalAmount || 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            placeholder="Tìm căn hộ, chủ hộ, tên quỹ..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-md bg-white"
          />
        </div>
        <select
          value={filters.feeItemId}
          onChange={(e) => setFilters({ ...filters, feeItemId: e.target.value })}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="">Tất cả quỹ</option>
          {funds.map((f) => (
            <option key={f.id} value={f.id}>
              {f.feeName}
            </option>
          ))}
        </select>
        <input
          type="month"
          value={filters.campaignPeriod}
          onChange={(e) => setFilters({ ...filters, campaignPeriod: e.target.value })}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
          title="Lọc theo kỳ đợt (YYYY-MM)"
        />
        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Ghi nhận đóng góp
        </button>
      </div>

      <div className="border border-slate-300 rounded-md overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-300">
              <th className="text-cell px-4 py-2.5 font-bold">Căn hộ</th>
              <th className="text-cell px-4 py-2.5 font-bold">Chủ hộ</th>
              <th className="text-cell px-4 py-2.5 font-bold">Quỹ đóng góp</th>
              <th className="text-cell px-4 py-2.5 font-bold">Ngày đóng</th>
              <th className="text-cell px-4 py-2.5 font-bold">Hình thức</th>
              <th className="num-cell px-4 py-2.5 font-bold">Số tiền</th>
              <th className="text-cell px-4 py-2.5 font-bold">Ghi chú</th>
              <th className="text-center px-4 py-2.5 font-bold">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {contributions.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-slate-500">
                  Chưa có bản ghi đóng góp nào
                </td>
              </tr>
            ) : (
              contributions.map((row) => (
                <tr key={row.id} className="border-b border-slate-200 hover:bg-slate-50">
                  <td className="text-cell px-4 py-2.5 font-bold text-blue-700 whitespace-nowrap">
                    {row.apartmentCode}
                  </td>
                  <td className="text-cell px-4 py-2.5 whitespace-nowrap">{row.headName}</td>
                  <td className="text-cell px-4 py-2.5 whitespace-nowrap">{row.feeName}</td>
                  <td className="text-cell px-4 py-2.5 whitespace-nowrap">{formatDate(row.contributionDate)}</td>
                  <td className="text-cell px-4 py-2.5 whitespace-nowrap">
                    {PAYMENT_LABELS[row.paymentMethod] || row.paymentMethod}
                  </td>
                  <td className="num-cell px-4 py-2.5 font-medium whitespace-nowrap">
                    {formatVnd(row.amount)}
                  </td>
                  <td className="text-cell px-4 py-2.5 text-slate-600 max-w-[200px] truncate" title={row.note || ''}>
                    {row.note || '—'}
                  </td>
                  <td className="text-center px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleDelete(row)}
                      className="p-1.5 border border-red-300 text-red-700 rounded hover:bg-red-50"
                      title="Xóa bản ghi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-4">Ghi nhận đóng góp tự nguyện</h2>
            {modalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{modalError}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Quỹ tự nguyện</label>
                <select
                  required
                  value={form.feeItemId}
                  onChange={(e) => setForm({ ...form, feeItemId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                >
                  <option value="">-- Chọn quỹ --</option>
                  {funds.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.feeName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Hộ gia đình</label>
                <select
                  required
                  value={form.householdId}
                  onChange={(e) => setForm({ ...form, householdId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                >
                  <option value="">-- Chọn hộ gia đình --</option>
                  {households.map((hh) => (
                    <option key={hh.id} value={hh.id}>
                      {hh.apartmentCode} — {hh.headName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Số tiền (VNĐ)</label>
                <input
                  type="number"
                  required
                  min={1000}
                  step={1000}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Ngày đóng</label>
                  <input
                    type="date"
                    required
                    value={form.contributionDate}
                    onChange={(e) => setForm({ ...form, contributionDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Hình thức</label>
                  <select
                    value={form.paymentMethod}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="CASH">Tiền mặt</option>
                    <option value="TRANSFER">Chuyển khoản</option>
                    <option value="VNPAY">VNPAY</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Ghi chú</label>
                <input
                  type="text"
                  maxLength={500}
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="VD: Đóng góp đợt tháng 12"
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Lưu đóng góp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
