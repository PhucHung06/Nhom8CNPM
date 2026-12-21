import { useCallback, useEffect, useRef, useState } from 'react';
import { CreditCard, RefreshCw, Search } from 'lucide-react';
import { paymentApi } from '../api/paymentApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatDateTime, formatVnd } from '../utils/formatters';

const TXN_STATUS_LABELS = {
  SUCCESS: 'Thành công',
  PENDING: 'Đang chờ',
  FAILED: 'Thất bại',
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const keywordRef = useRef('');

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await paymentApi.getAllTransactions({
        status: statusFilter,
        keyword: keywordRef.current,
      });
      setTransactions(res.data || []);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách giao dịch VNPAY'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    const timerId = setTimeout(() => {
      fetchTransactions();
    }, 0);

    return () => clearTimeout(timerId);
  }, [fetchTransactions]);

  return (
    <div className="space-y-5 bg-white text-black">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" /> Đối soát Giao dịch VNPAY
          </h1>
          <p className="text-slate-600">Theo dõi lịch sử thanh toán trực tuyến và kết quả IPN từ cổng VNPAY</p>
        </div>
        <button
          onClick={fetchTransactions}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 rounded hover:bg-slate-100"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Làm mới
        </button>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded">{errorMsg}</div>}

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              keywordRef.current = e.target.value;
              setKeyword(e.target.value);
            }}
            onKeyDown={(e) => e.key === 'Enter' && fetchTransactions()}
            placeholder="Tìm theo mã giao dịch, mã hóa đơn, căn hộ..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded bg-white"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="SUCCESS">Thành công</option>
          <option value="PENDING">Đang chờ</option>
          <option value="FAILED">Thất bại</option>
        </select>
        <button onClick={fetchTransactions} className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
          Tìm kiếm
        </button>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-slate-100 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 text-cell">Mã giao dịch</th>
              <th className="py-2.5 px-3 text-cell">Mã hóa đơn</th>
              <th className="py-2.5 px-3 text-cell">Căn hộ</th>
              <th className="py-2.5 px-3 num-cell">Số tiền (VNĐ)</th>
              <th className="py-2.5 px-3 text-cell">Mã VNPAY</th>
              <th className="py-2.5 px-3 text-cell">Ngân hàng</th>
              <th className="py-2.5 px-3 text-cell">Trạng thái</th>
              <th className="py-2.5 px-3 text-cell">Thời gian</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {transactions.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 text-cell font-mono text-xs">{t.txnRef}</td>
                <td className="py-2.5 px-3 text-cell font-mono">{t.invoiceCode}</td>
                <td className="py-2.5 px-3 text-cell font-medium">{t.apartmentCode}</td>
                <td className="py-2.5 px-3 num-cell font-bold">{formatVnd(t.amount)}</td>
                <td className="py-2.5 px-3 text-cell font-mono">{t.vnpTransactionNo || '—'}</td>
                <td className="py-2.5 px-3 text-cell">{t.bankCode || '—'}</td>
                <td className="py-2.5 px-3 text-cell">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${
                      t.status === 'SUCCESS'
                        ? 'bg-green-100 text-green-800'
                        : t.status === 'FAILED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {TXN_STATUS_LABELS[t.status] || t.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-cell">{formatDateTime(t.createdAt)}</td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  Chưa có giao dịch thanh toán VNPAY nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}