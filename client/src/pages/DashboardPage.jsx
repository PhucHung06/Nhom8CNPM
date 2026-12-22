import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Car,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  HeartHandshake,
  Users,
  Wallet,
} from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi';
import { contributionApi } from '../api/contributionApi';
import { parkingApi } from '../api/parkingApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatVnd } from '../utils/formatters';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [billingPeriod, setBillingPeriod] = useState('');
  const [summary, setSummary] = useState(null);
  const [revenues, setRevenues] = useState([]);
  const [contributions, setContributions] = useState(null);
  const [parking, setParking] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      dashboardApi.getSummary(billingPeriod),
      dashboardApi.getRevenueByPeriod(),
      contributionApi
        .getSummary(billingPeriod ? { campaignPeriod: billingPeriod } : {})
        .catch(() => ({ data: null })),
      parkingApi.getSummary().catch(() => ({ data: null })),
    ])
      .then(([sumRes, revRes, contribRes, parkRes]) => {
        if (!cancelled) {
          setErrorMsg('');
          setSummary(sumRes.data);
          setRevenues(revRes.data || []);
          setContributions(contribRes?.data || null);
          setParking(parkRes?.data || null);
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
      triggerDownload(
        new Blob([res.data], { type: 'application/pdf' }),
        `bao-cao-hoa-don-${billingPeriod || 'all'}.pdf`
      );
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xuất báo cáo PDF'));
    }
  };

  const maxBilled = Math.max(1, ...revenues.map((r) => Number(r.billedAmount || 0)));
  const parkingTotal = Number(parking?.totalSlots || 0);
  const parkingOccupied = Number(parking?.occupiedSlots || 0);
  const parkingPct = parkingTotal > 0 ? Math.round((parkingOccupied / parkingTotal) * 100) : 0;

  return (
    <div className="space-y-5 bg-white text-black">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold text-black">Tổng quan</h1>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={billingPeriod}
            onChange={(e) => setBillingPeriod(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
            aria-label="Lọc theo kỳ thu"
          />
          {billingPeriod && (
            <button
              onClick={() => setBillingPeriod('')}
              className="px-2.5 py-1.5 border border-slate-300 rounded-md text-xs text-slate-700 hover:bg-slate-50"
            >
              Tất cả
            </button>
          )}
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 rounded-md font-medium whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-600" /> Xuất Excel
          </button>
          <button
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 rounded-md font-medium whitespace-nowrap"
          >
            <FileText className="w-4 h-4 text-slate-600" /> Xuất PDF
          </button>
        </div>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-md">{errorMsg}</div>}

      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => navigate('/apartments')}
            className="text-left p-4 border border-slate-200 rounded-lg bg-white hover:border-blue-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Căn hộ đang ở</span>
              <Building2 className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-bold mt-1.5 tabular-nums">
              {summary.occupiedApartments} / {summary.totalApartments}
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded overflow-hidden mt-2">
              <div
                className="h-full bg-blue-600"
                style={{ width: `${Math.min(100, Number(summary.occupancyRate || 0))}%` }}
              />
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">{summary.occupancyRate}% lấp đầy</div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/households')}
            className="text-left p-4 border border-slate-200 rounded-lg bg-white hover:border-blue-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Hộ gia đình / Nhân khẩu</span>
              <Users className="w-4 h-4 text-slate-600" />
            </div>
            <div className="text-xl font-bold mt-1.5 tabular-nums">
              {summary.activeHouseholds} hộ · {summary.totalResidents} người
            </div>
            <div className="text-xs text-slate-500 mt-3 tabular-nums">
              {summary.pendingComplaints} khiếu nại chờ xử lý
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/invoices')}
            className="text-left p-4 border border-slate-200 rounded-lg bg-white hover:border-blue-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Đã thu ({summary.collectionRate}%)</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-emerald-700 mt-1.5 tabular-nums">
              {formatVnd(summary.totalCollectedAmount)}
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded overflow-hidden mt-2">
              <div
                className="h-full bg-emerald-600"
                style={{ width: `${Math.min(100, Number(summary.collectionRate || 0))}%` }}
              />
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">
              {summary.paidInvoices} / {summary.totalInvoices} hóa đơn
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/invoices')}
            className="text-left p-4 border border-slate-200 rounded-lg bg-white hover:border-blue-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Công nợ chưa thu</span>
              <Wallet className="w-4 h-4 text-red-600" />
            </div>
            <div className="text-xl font-bold text-red-700 mt-1.5 tabular-nums">
              {formatVnd(summary.totalDebtAmount)}
            </div>
            <div className="text-xs text-slate-500 mt-3 tabular-nums">{summary.unpaidInvoices} hóa đơn chưa thu</div>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 space-y-4">
          <div className="border border-slate-200 rounded-lg p-4 space-y-3 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-black">Doanh thu theo kỳ</h2>
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" /> Đã thu
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-200 inline-block" /> Còn lại
                </span>
              </div>
            </div>

            {revenues.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">Chưa có dữ liệu hóa đơn</p>
            ) : (
              <div className="space-y-4">
                {revenues.map((r) => {
                  const billed = Number(r.billedAmount || 0);
                  const collected = Number(r.collectedAmount || 0);
                  const billedPct = Math.round((billed / maxBilled) * 100);
                  const collectedPct = Math.round((collected / maxBilled) * 100);
                  const rate = billed > 0 ? Math.round((collected / billed) * 100) : 0;
                  return (
                    <div key={r.billingPeriod} className="space-y-1.5">
                      <div className="flex flex-wrap justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-black">
                          {r.billingPeriod}{' '}
                          <span className="font-sans font-normal text-slate-500">({rate}%)</span>
                        </span>
                        <span className="tabular-nums text-slate-700">
                          <strong className="text-emerald-700">{formatVnd(collected)}</strong> /{' '}
                          <strong>{formatVnd(billed)}</strong> ({r.paidInvoices}/{r.totalInvoices} HĐ)
                        </span>
                      </div>
                      <div className="w-full h-5 bg-slate-100 rounded overflow-hidden relative">
                        <div className="h-full bg-blue-200 absolute top-0 left-0" style={{ width: `${billedPct}%` }} />
                        <div
                          className="h-full bg-emerald-600 absolute top-0 left-0"
                          style={{ width: `${collectedPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {summary && (
            <div className="border border-slate-200 rounded-lg p-4 bg-white">
              <h2 className="font-semibold text-black mb-2 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" /> Cần xử lý ngay
              </h2>
              <div className="divide-y divide-slate-100 text-sm">
                <div className="py-2 flex items-center justify-between gap-2">
                  <span className="text-slate-700">Hóa đơn chưa thanh toán</span>
                  <button
                    type="button"
                    onClick={() => navigate('/invoices')}
                    className="text-blue-700 hover:underline font-medium tabular-nums whitespace-nowrap"
                  >
                    {summary.unpaidInvoices} hóa đơn →
                  </button>
                </div>
                <div className="py-2 flex items-center justify-between gap-2">
                  <span className="text-slate-700">Khiếu nại đang chờ xử lý</span>
                  <button
                    type="button"
                    onClick={() => navigate('/complaints')}
                    className="text-blue-700 hover:underline font-medium tabular-nums whitespace-nowrap"
                  >
                    {summary.pendingComplaints} phiếu →
                  </button>
                </div>
                <div className="py-2 flex items-center justify-between gap-2">
                  <span className="text-slate-700">Quản lý &amp; duyệt tài khoản cư dân</span>
                  <button
                    type="button"
                    onClick={() => navigate('/admin/users')}
                    className="text-blue-700 hover:underline font-medium whitespace-nowrap"
                  >
                    Mở →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="border border-slate-200 rounded-lg p-4 bg-white">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-semibold text-black flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-rose-600" /> Quỹ đóng góp tự nguyện
              </h2>
              <button
                type="button"
                onClick={() => navigate('/contributions')}
                className="text-xs text-blue-700 hover:underline whitespace-nowrap"
              >
                Xem chi tiết
              </button>
            </div>
            {contributions ? (
              <>
                <div className="flex items-baseline justify-between mb-2 pb-2 border-b border-slate-100">
                  <span className="text-xs text-slate-500">
                    {contributions.totalParticipatingHouseholds || 0} hộ · {contributions.totalTransactions || 0} lượt
                  </span>
                  <span className="font-bold text-emerald-700 tabular-nums">
                    {formatVnd(contributions.totalAmount || 0)}
                  </span>
                </div>
                <div className="space-y-1.5 text-sm">
                  {(contributions.funds || []).map((f) => (
                    <div key={f.feeItemId} className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 truncate">{f.feeName}</span>
                      <span className="tabular-nums font-medium whitespace-nowrap">
                        {formatVnd(f.totalAmount || 0)}
                      </span>
                    </div>
                  ))}
                  {(!contributions.funds || contributions.funds.length === 0) && (
                    <p className="text-xs text-slate-500">Chưa có quỹ tự nguyện</p>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500">Đang tải...</p>
            )}
          </div>

          <div className="border border-slate-200 rounded-lg p-4 bg-white">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-semibold text-black flex items-center gap-1.5">
                <Car className="w-4 h-4 text-slate-700" /> Bãi đỗ xe
              </h2>
              <button
                type="button"
                onClick={() => navigate('/parking')}
                className="text-xs text-blue-700 hover:underline whitespace-nowrap"
              >
                Quản lý
              </button>
            </div>
            {parking ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Lốt đỗ đã sử dụng</span>
                  <span className="tabular-nums font-semibold text-black">
                    {parkingOccupied} / {parkingTotal} ({parkingPct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded overflow-hidden">
                  <div className="h-full bg-blue-600" style={{ width: `${Math.min(100, parkingPct)}%` }} />
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="p-2 bg-slate-50 rounded border border-slate-100">
                    <div className="text-slate-500">Lốt trống</div>
                    <div className="font-bold text-black tabular-nums mt-0.5">{parking.emptySlots || 0}</div>
                  </div>
                  <div className="p-2 bg-slate-50 rounded border border-slate-100">
                    <div className="text-slate-500">Xe đang gửi</div>
                    <div className="font-bold text-black tabular-nums mt-0.5">{parking.activeVehicles || 0}</div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Đang tải...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
