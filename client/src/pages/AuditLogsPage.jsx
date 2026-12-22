import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminSystemApi } from '../api/adminSystemApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatDateTime } from '../utils/formatters';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [targetTable, setTargetTable] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchLogs = async (nextPage = page, nextTargetTable = targetTable) => {
    setErrorMsg('');
    try {
      const res = await adminSystemApi.getAuditLogs({ page: nextPage, size: 20, keyword, targetTable: nextTargetTable });
      setLogs(res.data.content || []);
      setPage(res.data.page || 0);
      setTotalPages(res.data.totalPages || 0);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải nhật ký hệ thống'));
    }
  };

  useEffect(() => {
    let ignore = false;

    const loadInitialLogs = async () => {
      try {
        const res = await adminSystemApi.getAuditLogs({ page: 0, size: 20, keyword: '', targetTable: '' });
        if (!ignore) {
          setLogs(res.data.content || []);
          setPage(res.data.page || 0);
          setTotalPages(res.data.totalPages || 0);
        }
      } catch (err) {
        if (!ignore) {
          setErrorMsg(getApiErrorMessage(err, 'Không thể tải nhật ký hệ thống'));
        }
      }
    };

    loadInitialLogs();
    return () => {
      ignore = true;
    };
  }, []);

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
            onKeyDown={(e) => e.key === 'Enter' && fetchLogs(0)}
            placeholder="Tìm theo tài khoản, họ tên hoặc chi tiết..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-md bg-white"
          />
        </div>
        <select
          value={targetTable}
          onChange={(e) => setTargetTable(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="">Tất cả bảng</option>
          <option value="users">users</option>
          <option value="apartments">apartments</option>
          <option value="households">households</option>
          <option value="invoices">invoices</option>
          <option value="payment_transactions">payment_transactions</option>
          <option value="parking_contracts">parking_contracts</option>
          <option value="complaints">complaints</option>
          <option value="system_configs">system_configs</option>
        </select>
        <button onClick={() => fetchLogs(0)} className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium whitespace-nowrap">
          Lọc
        </button>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 text-cell">Thời gian</th>
              <th className="py-2.5 px-3 text-cell">Người thực hiện</th>
              <th className="py-2.5 px-3 text-cell">Hành động</th>
              <th className="py-2.5 px-3 text-cell">Bảng</th>
              <th className="py-2.5 px-3 text-cell">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {logs.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 text-cell whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                <td className="py-2.5 px-3 text-cell whitespace-nowrap">
                  <div className="font-medium">{l.fullName}</div>
                  <div className="text-xs text-slate-500 font-mono">{l.username}</div>
                </td>
                <td className="py-2.5 px-3 text-cell font-mono text-xs font-semibold text-blue-700 whitespace-nowrap">{l.actionName}</td>
                <td className="py-2.5 px-3 text-cell font-mono text-xs whitespace-nowrap">{l.targetTable}</td>
                <td className="py-2.5 px-3 text-cell text-xs max-w-xs truncate" title={l.details}>
                  {l.details}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  Không có bản ghi nhật ký nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-end items-center gap-2">
          <button
            disabled={page <= 0}
            onClick={() => fetchLogs(page - 1)}
            className="px-3 py-1.5 border rounded disabled:opacity-40"
          >
            Trước
          </button>
          <span>
            Trang {page + 1} / {totalPages}
          </span>
          <button
            disabled={page + 1 >= totalPages}
            onClick={() => fetchLogs(page + 1)}
            className="px-3 py-1.5 border rounded disabled:opacity-40"
          >
            Sau
          </button>
        </div>
      )}
    </div>
  );
}