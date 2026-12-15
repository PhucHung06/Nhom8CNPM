import { useEffect, useState } from 'react';
import { BarChart3, Building2, Download, FileSpreadsheet, FileText, Users, Wallet } from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatVnd } from '../utils/formatters';

export default function DashboardPage() {
  const [billingPeriod, setBillingPeriod] = useState('');
  const [summary, setSummary] = useState(null);
  const [revenues, setRevenues] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      dashboardApi.getSummary(billingPeriod),
      dashboardApi.getRevenueByPeriod(),
    ])
      .then(([sumRes, revRes]) => {
        if (!cancelled) {
          setErrorMsg('');
          setSummary(sumRes.data);
          setRevenues(revRes.data || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(getApiErrorMessage(err, 'Không thể tải dữ liệu thống kê Dashboard'));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [billingPeriod]);

  const triggerDownload = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleExportExcel = async () => {
    try {
      const res = await dashboardApi.downloadInvoicesExcel({ billingPeriod });
      triggerDownload(new Blob([res.data]), `bao-cao-hoa-don-${billingPeriod || 'all'}.xlsx`);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xuất báo cáo Excel'));
    }
  };

  const handleExportPdf = async () => {
    try {
      const res = await dashboardApi.downloadInvoicesPdf({ billingPeriod });
      triggerDownload(new Blob([res.data], { type: 'application/pdf' }), `bao-cao-hoa-don-${billingPeriod || 'all'}.pdf`);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xuất báo cáo PDF'));
    }
  };

  const maxBilled = Math.max(1, ...revenues.map((r) => Number(r.billedAmount || 0)));

  return (
    <div className="space-y-5 bg-white text-black">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" /> Tổng quan & Báo cáo Tài chính
          </h1>
          <p className="text-slate-600">Theo dõi tỷ lệ lấp đầy, tiến độ thu phí và xuất báo cáo Excel / PDF</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={billingPeriod}
            onChange={(e) => setBillingPeriod(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded"
          />
          {billingPeriod && (
            <button onClick={() => setBillingPeriod('')} className="px-3 py-2 border border-slate-300 rounded text-xs">
              Tất cả kỳ
            </button>
          )}
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium"
          >
            <FileSpreadsheet className="w-4 h-4" /> Xuất Excel
          </button>
          <button
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-medium"
          >
            <FileText className="w-4 h-4" /> Xuất PDF
          </button>
        </div>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded">{errorMsg}</div>}

      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 border border-slate-200 rounded-lg bg-slate-50">
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <Building2 className="w-4 h-4 text-blue-600" /> Căn hộ đã ở / Tổng số
            </div>
            <div className="text-xl font-bold mt-1">
              {summary.occupiedApartments} / {summary.totalApartments} ({summary.occupancyRate}%)
            </div>
          </div>

          <div className="p-4 border border-slate-200 rounded-lg bg-slate-50">
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <Users className="w-4 h-4 text-blue-600" /> Hộ gia đình / Nhân khẩu
            </div>
            <div className="text-xl font-bold mt-1">
              {summary.activeHouseholds} hộ • {summary.totalResidents} người
            </div>
          </div>

          <div className="p-4 border border-slate-200 rounded-lg bg-green-50">
            <div className="text-xs text-slate-600 flex items-center gap-1">
              <Wallet className="w-4 h-4 text-green-700" /> Đã thu ({summary.collectionRate}%)
            </div>
            <div className="text-xl font-bold text-green-700 mt-1">{formatVnd(summary.totalCollectedAmount)} VNĐ</div>
            <div className="text-xs text-slate-600 mt-0.5">
              {summary.paidInvoices} / {summary.totalInvoices} hóa đơn
            </div>
          </div>

          <div className="p-4 border border-slate-200 rounded-lg bg-red-50">
            <div className="text-xs text-slate-600 flex items-center gap-1">
              <Download className="w-4 h-4 text-red-700" /> Công nợ chưa thu
            </div>
            <div className="text-xl font-bold text-red-700 mt-1">{formatVnd(summary.totalDebtAmount)} VNĐ</div>
            <div className="text-xs text-slate-600 mt-0.5">
              {summary.unpaidInvoices} hóa đơn chưa thu • {summary.pendingComplaints} khiếu nại chờ xử lý
            </div>
          </div>
        </div>
      )}

      <div className="border border-slate-200 rounded-lg p-4 space-y-3">
        <h2 className="font-bold">Biểu đồ Doanh thu theo Kỳ thu</h2>
        {revenues.length === 0 ? (
          <p className="text-slate-500 py-4 text-center">Chưa có dữ liệu hóa đơn</p>
        ) : (
          <div className="space-y-3">
            {revenues.map((r) => {
              const billedPct = Math.round((Number(r.billedAmount || 0) / maxBilled) * 100);
              const collectedPct = Math.round((Number(r.collectedAmount || 0) / maxBilled) * 100);
              return (
                <div key={r.billingPeriod} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="font-mono font-bold">{r.billingPeriod}</span>
                    <span>
                      Đã thu: <strong className="text-green-700">{formatVnd(r.collectedAmount)}</strong> / Phát hành:{' '}
                      <strong>{formatVnd(r.billedAmount)} VNĐ</strong> ({r.paidInvoices}/{r.totalInvoices} HĐ)
                    </span>
                  </div>
                  <div className="w-full h-5 bg-slate-100 rounded overflow-hidden relative">
                    <div className="h-full bg-blue-200 absolute top-0 left-0" style={{ width: `${billedPct}%` }} />
                    <div className="h-full bg-green-600 absolute top-0 left-0" style={{ width: `${collectedPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}