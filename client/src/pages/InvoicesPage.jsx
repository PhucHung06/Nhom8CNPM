import { useCallback, useEffect, useState } from 'react';
import { Banknote, Eye, Search } from 'lucide-react';
import { invoiceApi } from '../api/invoiceApi';
import { householdApi } from '../api/householdApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatDateTime, formatNumber, formatVnd } from '../utils/formatters';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [households, setHouseholds] = useState([]);
  const [filters, setFilters] = useState({
    keyword: '',
    billingPeriod: '',
    status: 'ALL',
    householdId: '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [detailModal, setDetailModal] = useState({ open: false, invoice: null });
  const [payModal, setPayModal] = useState({ open: false, invoice: null, note: '' });
  const [payError, setPayError] = useState('');

  const loadInvoices = useCallback(async () => {
    try {
      const res = await invoiceApi.getAll(filters);
      setInvoices(res.data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách hóa đơn'));
    }
  }, [filters]);

  useEffect(() => {
    householdApi
      .getAll({})
      .then((res) => setHouseholds(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadInvoices();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadInvoices]);

  const openDetail = async (id) => {
    try {
      const res = await invoiceApi.getDetail(id);
      setDetailModal({ open: true, invoice: res.data });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải chi tiết hóa đơn'));
    }
  };

  const openPayModal = (inv) => {
    setPayModal({ open: true, invoice: inv, note: '' });
    setPayError('');
  };

  const handleConfirmCash = async (e) => {
    e.preventDefault();
    setPayError('');
    try {
      const res = await invoiceApi.payCash(payModal.invoice.id, payModal.note);
      setPayModal({ open: false, invoice: null, note: '' });
      setSuccessMsg(
        `Đã xác nhận thu tiền mặt hóa đơn ${res.data.invoiceCode} (${formatVnd(res.data.totalAmount)}) — Người thu: ${res.data.collectedByName}`
      );
      loadInvoices();
    } catch (err) {
      setPayError(getApiErrorMessage(err, 'Không thể xác nhận thanh toán'));
    }
  };

  const totalAmount = invoices.reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);
  const paidAmount = invoices
    .filter((i) => i.status === 'PAID')
    .reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);
  const unpaidAmount = totalAmount - paidAmount;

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
            placeholder="Tìm mã phiếu, căn hộ, chủ hộ..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-md bg-white"
          />
        </div>
        <select
          value={filters.householdId}
          onChange={(e) => setFilters({ ...filters, householdId: e.target.value })}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="">Tất cả hộ</option>
          {households.map((h) => (
            <option key={h.id} value={h.id}>
              {h.apartmentCode} - {h.headName}
            </option>
          ))}
        </select>
        <input
          type="month"
          value={filters.billingPeriod}
          onChange={(e) => setFilters({ ...filters, billingPeriod: e.target.value })}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="UNPAID">Chưa thanh toán</option>
          <option value="PAID">Đã thanh toán</option>
        </select>
      </div>

      <div className="text-sm text-slate-600 tabular-nums">
        Tổng ({invoices.length} hóa đơn): <strong className="text-black">{formatVnd(totalAmount)}</strong>
        <span className="mx-2 text-slate-300">·</span>
        Đã thu: <strong className="text-emerald-700">{formatVnd(paidAmount)}</strong>
        <span className="mx-2 text-slate-300">·</span>
        Chưa thu: <strong className="text-red-700">{formatVnd(unpaidAmount)}</strong>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 text-cell">Mã phiếu thu</th>
              <th className="py-2.5 px-3 text-cell">Căn hộ</th>
              <th className="py-2.5 px-3 text-cell">Chủ hộ</th>
              <th className="py-2.5 px-3 text-cell">Kỳ thu</th>
              <th className="py-2.5 px-3 num-cell">Phí dịch vụ</th>
              <th className="py-2.5 px-2.5 num-cell">Điện/Nước</th>
              <th className="py-2.5 px-2.5 num-cell">Gửi xe</th>
              <th className="py-2.5 px-2.5 num-cell">Tổng tiền</th>
              <th className="py-2.5 px-2.5 text-cell">Trạng thái</th>
              <th className="py-2.5 px-2.5 text-cell">Người thu</th>
              <th className="py-2.5 px-2.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-2.5 text-cell font-mono whitespace-nowrap">{inv.invoiceCode}</td>
                <td className="py-2.5 px-2.5 text-cell font-semibold text-blue-700 whitespace-nowrap">{inv.apartmentCode}</td>
                <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">{inv.headName}</td>
                <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">{inv.billingPeriod}</td>
                <td className="py-2.5 px-2.5 num-cell whitespace-nowrap">{formatVnd(inv.serviceFeeTotal)}</td>
                <td className="py-2.5 px-2.5 num-cell whitespace-nowrap">{formatVnd(inv.utilityFeeTotal)}</td>
                <td className="py-2.5 px-2.5 num-cell whitespace-nowrap">{formatVnd(inv.parkingFeeTotal || 0)}</td>
                <td className="py-2.5 px-2.5 num-cell font-semibold whitespace-nowrap">{formatVnd(inv.totalAmount)}</td>
                <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${
                      inv.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {inv.status === 'PAID' ? 'Đã thu' : 'Chưa thu'}
                  </span>
                </td>
                <td className="py-2.5 px-2.5 text-cell text-slate-600 whitespace-nowrap">
                  {inv.status === 'PAID' ? (
                    <div>
                      <div className="font-medium text-black">{inv.collectedByName || '—'}</div>
                      <div className="text-xs">{formatDateTime(inv.paidAt)}</div>
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => openDetail(inv.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 rounded text-xs hover:bg-slate-100 whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" /> Chi tiết
                    </button>
                    {inv.status === 'UNPAID' && (
                      <button
                        onClick={() => openPayModal(inv)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium whitespace-nowrap"
                      >
                        <Banknote className="w-3.5 h-3.5" /> Thu tiền mặt
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={11} className="py-8 text-center text-slate-500">
                  Không có phiếu thu / hóa đơn nào phù hợp
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {detailModal.open && detailModal.invoice && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-base font-bold">Chi tiết phiếu thu {detailModal.invoice.invoiceCode}</h2>
                <p className="text-slate-600">
                  Căn hộ {detailModal.invoice.apartmentCode} • {detailModal.invoice.headName} • Kỳ{' '}
                  {detailModal.invoice.billingPeriod}
                </p>
              </div>
              <button
                onClick={() => setDetailModal({ open: false, invoice: null })}
                className="px-3 py-1 border border-slate-300 rounded"
              >
                Đóng
              </button>
            </div>
            <table className="w-full border-collapse border border-slate-200">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3 text-cell">Khoản mục</th>
                  <th className="py-2 px-3 text-cell">Loại</th>
                  <th className="py-2 px-3 num-cell">Số lượng</th>
                  <th className="py-2 px-3 text-cell">Đơn vị</th>
                  <th className="py-2 px-3 num-cell">Đơn giá</th>
                  <th className="py-2 px-3 num-cell">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(detailModal.invoice.items || []).map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 px-3 text-cell">{item.itemName}</td>
                    <td className="py-2 px-3 text-cell">{item.itemType === 'FEE' ? 'Phí cố định' : 'Tiện ích'}</td>
                    <td className="py-2 px-3 num-cell">{formatNumber(item.quantity)}</td>
                    <td className="py-2 px-3 text-cell">{item.unit}</td>
                    <td className="py-2 px-3 num-cell">{formatVnd(item.unitPrice)}</td>
                    <td className="py-2 px-3 num-cell font-medium">{formatVnd(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-300">
                <tr>
                  <td colSpan={5} className="py-2.5 px-3 text-right font-bold">
                    Tổng cộng:
                  </td>
                  <td className="py-2.5 px-3 num-cell font-bold text-blue-700">
                    {formatVnd(detailModal.invoice.totalAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {payModal.open && payModal.invoice && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-2">Xác nhận thu tiền mặt tại quầy</h2>
            <p className="text-slate-600 mb-4">
              Phiếu thu <strong>{payModal.invoice.invoiceCode}</strong> — Căn hộ{' '}
              <strong>{payModal.invoice.apartmentCode}</strong> ({payModal.invoice.headName})
            </p>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded mb-4 flex justify-between items-center">
              <span>Số tiền thu:</span>
              <strong className="text-lg text-blue-700">{formatVnd(payModal.invoice.totalAmount)}</strong>
            </div>
            {payError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{payError}</div>
            )}
            <form onSubmit={handleConfirmCash} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Ghi chú thu tiền (tùy chọn)</label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={payModal.note}
                  onChange={(e) => setPayModal({ ...payModal, note: e.target.value })}
                  placeholder="VD: Chủ hộ đóng đủ tiền mặt tại quầy lễ tân"
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayModal({ open: false, invoice: null, note: '' })}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded font-medium">
                  Xác nhận đã thu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
