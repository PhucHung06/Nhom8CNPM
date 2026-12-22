import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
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
  const [errorMsg, setErrorMsg] = useState('');

  const fetchTransactions = useCallback(async () => {
    setErrorMsg('');
    try {
      const res = await paymentApi.getAllTransactions({
        status: statusFilter,
        keyword,
      });
      setTransactions(res.data || []);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách giao dịch VNPAY'));
    }
  }, [statusFilter, keyword]);

  useEffect(() => {
    const timerId = setTimeout(() => {
      fetchTransactions();
    }, 200);
    return () => clearTimeout(timerId);
  }, [fetchTransactions]);

  return (
    <div className="space-y-4 bg-white text-black">
      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-md">{errorMsg}</div>}

      <div className="flex flex-wrap gap-2.5 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo mã giao dịch, mã hóa đơn, căn hộ..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-md bg-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="SUCCESS">Thành công</option>
          <option value="PENDING">Đang chờ</option>
          <option value="FAILED">Thất bại</option>
        </select>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 text-cell">Mã giao dịch</th>
              <th className="py-2.5 px-3 text-cell">Mã hóa đơn</th>
              <th className="py-2.5 px-3 text-cell">Căn hộ</th>
              <th className="py-2.5 px-3 num-cell">Số tiền</th>
              <th className="py-2.5 px-3 text-cell">Mã VNPAY</th>
              <th className="py-2.5 px-3 text-cell">Ngân hàng</th>
              <th className="py-2.5 px-3 text-cell">Trạng thái</th>
              <th className="py-2.5 px-3 text-cell">Thời gian</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {transactions.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 text-cell font-mono text-xs whitespace-nowrap">{t.txnRef}</td>
                <td className="py-2.5 px-3 text-cell font-mono whitespace-nowrap">{t.invoiceCode}</td>
                <td className="py-2.5 px-3 text-cell font-medium whitespace-nowrap">{t.apartmentCode}</td>
                <td className="py-2.5 px-3 num-cell font-semibold whitespace-nowrap">{formatVnd(t.amount)}</td>
                <td className="py-2.5 px-3 text-cell font-mono whitespace-nowrap">{t.vnpTransactionNo || '—'}</td>
                <td className="py-2.5 px-3 text-cell whitespace-nowrap">{t.bankCode || '—'}</td>
                <td className="py-2.5 px-3 text-cell whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${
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
                <td className="py-2.5 px-3 text-cell whitespace-nowrap">{formatDateTime(t.createdAt)}</td>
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
